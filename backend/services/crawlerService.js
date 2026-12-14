import crypto from "crypto";
import dns from "dns/promises";
import net from "net";
import * as cheerio from "cheerio";

import KnowledgeChunk from "../models/KnowledgeChunk.js";
import WebsiteScan from "../models/WebsiteScan.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import ContentPage from "../models/ContentPage.js";
import WebsiteConfig from "../models/WebsiteConfig.js";
import { DEFAULT_SITE_SNAPSHOT } from "../utils/defaultSiteConfig.js";
import { generateEmbedding } from "./aiService.js";

const MAX_PAGES = 30;
const CHUNK_SIZE = 850;
const CHUNK_OVERLAP = 120;

function isPrivateOrBlockedIp(ip) {
  if (!ip) return true;
  const clean = ip.replace(/^::ffff:/i, "");
  if (net.isIPv4(clean)) {
    const parts = clean.split(".").map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true; // Cloud metadata 169.254.169.254
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(clean)) {
    const lower = clean.toLowerCase();
    if (
      lower === "::1" ||
      lower === "::" ||
      lower.startsWith("fe80:") ||
      lower.startsWith("fc") ||
      lower.startsWith("fd")
    ) {
      return true;
    }
  }
  return false;
}

export async function validatePublicUrl(rawUrl, allowedDomains = []) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("Invalid URL format.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http and https URLs are allowed.");
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    net.isIP(host) && isPrivateOrBlockedIp(host)
  ) {
    throw new Error("Access to localhost or private/internal addresses is blocked.");
  }

  if (Array.isArray(allowedDomains) && allowedDomains.length > 0) {
    const normalized = allowedDomains.map((d) => d.toLowerCase().trim()).filter(Boolean);
    if (normalized.length > 0 && !normalized.some((d) => host === d || host.endsWith(`.${d}`))) {
      throw new Error(`Domain "${host}" is not in the approved public domains list.`);
    }
  }

  try {
    const lookup = await dns.lookup(host, { all: true });
    if (!lookup || lookup.length === 0 || lookup.some((r) => isPrivateOrBlockedIp(r.address))) {
      throw new Error("Target host resolves to a blocked private or internal IP.");
    }
  } catch (err) {
    if (err.message.includes("blocked")) throw err;
    throw new Error(`Could not resolve public host "${host}".`);
  }

  return parsed;
}

async function fetchRobotsDisallow(origin) {
  try {
    const res = await fetch(`${origin}/robots.txt`, {
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) return [];
    const text = await res.text();
    const lines = text.split(/\r?\n/);
    let inWildcard = false;
    const disallowed = [];
    for (const raw of lines) {
      const line = raw.split("#")[0].trim();
      if (!line) continue;
      if (/^user-agent:\s*\*/i.test(line)) {
        inWildcard = true;
      } else if (/^user-agent:/i.test(line)) {
        inWildcard = false;
      } else if (inWildcard && /^disallow:/i.test(line)) {
        const path = line.replace(/^disallow:/i, "").trim();
        if (path) disallowed.push(path);
      }
    }
    return disallowed;
  } catch {
    return [];
  }
}

function isDisallowedByRobots(pathname, disallowedPaths) {
  return disallowedPaths.some((rule) => rule === "/" || pathname.startsWith(rule));
}

async function fetchSitemapUrls(origin) {
  try {
    const res = await fetch(`${origin}/sitemap.xml`, {
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const $ = cheerio.load(xml, { xmlMode: true });
    const urls = [];
    $("url > loc").each((_i, el) => {
      const loc = $(el).text().trim();
      if (loc.startsWith(origin)) urls.push(loc);
    });
    return urls.slice(0, MAX_PAGES);
  } catch {
    return [];
  }
}

function chunkText(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= CHUNK_SIZE) return [clean];

  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    const end = Math.min(start + CHUNK_SIZE, clean.length);
    chunks.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = end - CHUNK_OVERLAP;
  }
  return chunks;
}

function hashContent(str) {
  return crypto.createHash("sha256").update(str).digest("hex");
}

async function buildChunksForDocument({
  url,
  title,
  sourceType,
  text,
  metadata = {},
  scanId,
  settings,
  seenHashes
}) {
  const chunks = chunkText(text);
  const docsToInsert = [];

  for (let i = 0; i < chunks.length; i++) {
    const content = chunks[i];
    const contentHash = hashContent(`${url}::${content}`);
    if (seenHashes.has(contentHash)) continue;
    seenHashes.add(contentHash);

    const embedding = await generateEmbedding(`${title}\n${content}`, settings);
    docsToInsert.push({
      url,
      title,
      sourceType,
      content,
      contentHash,
      chunkIndex: i,
      embedding,
      metadata,
      scanId
    });
  }

  return docsToInsert;
}

async function indexDocument(params) {
  const docsToInsert = await buildChunksForDocument(params);
  if (docsToInsert.length > 0) {
    await KnowledgeChunk.insertMany(docsToInsert);
  }
  return docsToInsert.length;
}

export async function buildStoreKnowledgeDocs() {
  const [products, categories, pages, siteConfig] = await Promise.all([
    Product.find({ isActive: { $ne: false } }).lean(),
    Category.find({ isActive: { $ne: false } }).sort({ displayOrder: 1, name: 1 }).lean(),
    ContentPage.find({ isPublished: { $ne: false } }).lean(),
    WebsiteConfig.findOne().lean()
  ]);

  const docs = [];
  const fabricSet = new Set();

  for (const p of products) {
    if (p.fabric) fabricSet.add(p.fabric.trim());
    const url = `/product/${p.slug || p._id}`;
    const variationsText = Array.isArray(p.variations)
      ? p.variations
          .filter((v) => v.isActive !== false)
          .map((v) => {
            if (v.fabric) fabricSet.add(String(v.fabric).trim());
            return `${v.color || ""} ${v.fabric || ""} ${v.size || ""} - ₹${v.price || p.price}`;
          })
          .join("; ")
      : "";

    const text = [
      `Product: ${p.name}`,
      `Category: ${p.category || "Dupatta"}`,
      p.collection ? `Collection: ${p.collection}` : "",
      p.fabric ? `Fabric: ${p.fabric}` : "",
      p.craft ? `Craft: ${p.craft}` : "",
      p.occasion ? `Occasion: ${p.occasion}` : "",
      `Price: ₹${p.price}`,
      p.compareAtPrice > p.price ? `MRP: ₹${p.compareAtPrice}` : "",
      p.description ? `Description: ${p.description}` : "",
      variationsText ? `Available Variations: ${variationsText}` : "",
      `Stock: ${p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}`
    ]
      .filter(Boolean)
      .join(". ");

    docs.push({
      url,
      title: p.name,
      sourceType: "product",
      text,
      metadata: { price: p.price, category: p.category, fabric: p.fabric || "" }
    });
  }

  for (const cat of categories) {
    const text = [
      `Category: ${cat.name}`,
      cat.tagline ? `Tagline: ${cat.tagline}` : "",
      cat.description ? `Description: ${cat.description}` : ""
    ]
      .filter(Boolean)
      .join(". ");

    docs.push({
      url: `/products?category=${encodeURIComponent(cat.name)}`,
      title: cat.name,
      sourceType: "category",
      text,
      metadata: { slug: cat.slug }
    });
  }

  if (categories.length > 0 || fabricSet.size > 0) {
    const fabricsList = Array.from(fabricSet).filter(Boolean);
    const summaryParts = [];
    if (categories.length > 0) {
      summaryParts.push(
        `Available Categories: ${categories.map((c) => c.name).join(", ")}`
      );
    }
    if (fabricsList.length > 0) {
      summaryParts.push(`Available Fabrics in Catalog: ${fabricsList.join(", ")}`);
    }
    summaryParts.push(
      "Signature Indian Weaves & Fabrics featured at Amardeep Dupatta House: Banarasi, Phulkari, Bandhani, Organza, Silk, Georgette, Cotton, Chanderi, and Bridal Net Dupattas."
    );
    docs.push({
      url: "/products",
      title: "Store Categories & Available Fabrics",
      sourceType: "category",
      text: summaryParts.join(". ")
    });
  }

  const business = {
    ...DEFAULT_SITE_SNAPSHOT.businessInfo,
    ...(siteConfig?.businessInfo || {})
  };
  const freeShippingThreshold = business.freeShippingThreshold ?? 999;

  docs.push(
    {
      url: "/about",
      title: `About ${business.brandName}`,
      sourceType: "page",
      text: `${business.brandName} is a heritage Indian dupatta boutique located at ${business.address}. ${business.aboutSummary} We specialize in Bridal Dupattas, Banarasi Zari, Bandhani, Phulkari, Chanderi, Organza, and festive silk drapes.`
    },
    {
      url: "/contact",
      title: "Contact, Shipping & Store Information",
      sourceType: "policy",
      text: `Store Address: ${business.address}. Store Hours: ${business.storeHours}. Phone & WhatsApp Styling Assistance: ${business.phone}. Email: ${business.email}. Shipping Policy: Free shipping across India on orders above ₹${freeShippingThreshold}. Cash on Delivery (COD) is available. Returns: 7-day return and exchange assurance.`
    }
  );

  for (const page of pages) {
    const sectionText = Array.isArray(page.sections)
      ? page.sections.map((s) => `${s.heading}: ${s.body}`).join(". ")
      : "";
    const text = [page.title, page.subtitle, page.content, sectionText]
      .filter(Boolean)
      .join(". ");
    if (!text) continue;

    docs.push({
      url: `/${page.slug}`,
      title: page.title,
      sourceType: "page",
      text
    });
  }

  return docs;
}

export async function runWebsiteAnalysis({ targetUrl, settings = {} }) {
  const scan = await WebsiteScan.create({
    status: "scanning",
    targetUrl: targetUrl || "store-catalog",
    startedAt: new Date()
  });

  const seenHashes = new Set();
  const pageResults = [];
  const failedPages = [];
  let totalChunksIndexed = 0;

  try {
    // 1 & 2. Build live MongoDB Product catalog, Categories, Pages & Store Policies chunks
    const storeDocs = await buildStoreKnowledgeDocs();
    const pendingChunks = [];
    const batchSize = 5;

    for (let i = 0; i < storeDocs.length; i += batchSize) {
      const batch = storeDocs.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async (doc) => {
          const built = await buildChunksForDocument({
            ...doc,
            scanId: scan._id,
            settings,
            seenHashes
          });
          return { doc, built };
        })
      );

      for (const { doc, built } of batchResults) {
        pendingChunks.push(...built);
        totalChunksIndexed += built.length;
        pageResults.push({
          url: doc.url,
          title: doc.title,
          status: "indexed",
          chunkCount: built.length,
          scannedAt: new Date()
        });
      }
    }

    // Replace previous knowledge base atomically once store docs are embedded
    await KnowledgeChunk.deleteMany({});
    if (pendingChunks.length > 0) {
      await KnowledgeChunk.insertMany(pendingChunks);
    }

    // 3. Crawl public website URL if provided and valid
    if (targetUrl && /^https?:\/\//i.test(targetUrl)) {
      const parsed = await validatePublicUrl(targetUrl, settings.allowedDomains);
      const origin = parsed.origin;
      const disallowed = await fetchRobotsDisallow(origin);
      const sitemapUrls = await fetchSitemapUrls(origin);

      const queue = Array.from(new Set([parsed.href, ...sitemapUrls])).slice(0, MAX_PAGES);
      const visited = new Set();

      while (queue.length > 0 && visited.size < MAX_PAGES) {
        const currentUrl = queue.shift();
        if (!currentUrl || visited.has(currentUrl)) continue;
        visited.add(currentUrl);

        try {
          const u = new URL(currentUrl);
          if (u.origin !== origin || isDisallowedByRobots(u.pathname, disallowed)) {
            pageResults.push({
              url: currentUrl,
              title: "",
              status: "skipped",
              chunkCount: 0,
              error: "Blocked by robots.txt or external origin"
            });
            continue;
          }

          const res = await fetch(currentUrl, {
            headers: { "User-Agent": "AmardeepBot/1.0 (+website-analyzer)" },
            signal: AbortSignal.timeout(8000)
          });

          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }

          const contentType = res.headers.get("content-type") || "";
          if (!contentType.includes("text/html")) continue;

          const html = await res.text();
          const $ = cheerio.load(html);

          // Never execute or keep scripts/styles
          $("script, style, noscript, iframe, svg").remove();

          const title = $("title").first().text().trim() || currentUrl;
          const metaDesc = $('meta[name="description"]').attr("content") || "";
          const headings = $("h1, h2, h3")
            .map((_i, el) => $(el).text().trim())
            .get()
            .filter(Boolean)
            .join(". ");
          const bodyText = $("main, article, body")
            .first()
            .text()
            .replace(/\s+/g, " ")
            .trim();

          const combined = [title, metaDesc, headings, bodyText]
            .filter(Boolean)
            .join(". ");

          const count = await indexDocument({
            url: currentUrl,
            title,
            sourceType: "webpage",
            text: combined,
            scanId: scan._id,
            settings,
            seenHashes
          });

          totalChunksIndexed += count;
          pageResults.push({
            url: currentUrl,
            title,
            status: "indexed",
            chunkCount: count,
            scannedAt: new Date()
          });

          // Discover internal links
          $("a[href]").each((_i, el) => {
            const href = $(el).attr("href");
            if (!href) return;
            try {
              const next = new URL(href, origin);
              if (
                next.origin === origin &&
                !visited.has(next.href) &&
                queue.length + visited.size < MAX_PAGES
              ) {
                queue.push(next.href.split("#")[0]);
              }
            } catch {
              // Ignore malformed links
            }
          });
        } catch (err) {
          failedPages.push({ url: currentUrl, error: err.message });
          pageResults.push({
            url: currentUrl,
            title: "",
            status: "failed",
            chunkCount: 0,
            error: err.message
          });
        }
      }
    }

    scan.status = "completed";
    scan.totalPagesScanned = pageResults.filter((p) => p.status === "indexed").length;
    scan.totalChunksIndexed = totalChunksIndexed;
    scan.pages = pageResults;
    scan.failedPages = failedPages;
    scan.completedAt = new Date();
    await scan.save();

    return scan;
  } catch (err) {
    scan.status = "failed";
    scan.error = err.message;
    scan.failedPages = failedPages;
    scan.completedAt = new Date();
    await scan.save();
    throw err;
  }
}
