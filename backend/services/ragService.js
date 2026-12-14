import KnowledgeChunk from "../models/KnowledgeChunk.js";
import { generateEmbedding } from "./aiService.js";
import {
  buildStoreKnowledgeDocs,
  runWebsiteAnalysis
} from "./crawlerService.js";

const STOP_WORDS = new Set([
  "what",
  "which",
  "where",
  "when",
  "have",
  "your",
  "with",
  "from",
  "this",
  "that",
  "does",
  "there",
  "about",
  "tell",
  "please",
  "offer",
  "available"
]);

let backgroundIndexPromise = null;

function triggerBackgroundCatalogIndex(settings) {
  if (backgroundIndexPromise) return;
  backgroundIndexPromise = runWebsiteAnalysis({ targetUrl: "", settings })
    .catch((err) => {
      console.error("AUTO CATALOG INDEX ERROR:", err.message);
    })
    .finally(() => {
      backgroundIndexPromise = null;
    });
}

function tokenizeQuery(query) {
  return String(query || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .map((w) => (w.endsWith("s") && w.length > 4 ? w.slice(0, -1) : w))
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function cosineSimilarity(vecA, vecB) {
  if (
    !Array.isArray(vecA) ||
    !Array.isArray(vecB) ||
    vecA.length === 0 ||
    vecA.length !== vecB.length
  ) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

function keywordScore(query, chunk) {
  const words = tokenizeQuery(query);
  if (words.length === 0) return 0;

  const title = String(chunk.title || "").toLowerCase();
  const body = String(chunk.content || chunk.text || "").toLowerCase();
  const haystack = `${title} ${body}`;

  let hits = 0;
  for (const w of words) {
    if (title.includes(w)) {
      hits += 1.5;
    } else if (haystack.includes(w)) {
      hits += 1;
    }
  }
  return hits / words.length;
}

async function searchLiveStoreDocs(cleanQuery, limit) {
  const docs = await buildStoreKnowledgeDocs();
  if (docs.length === 0) return [];

  const scored = docs
    .map((d) => ({
      url: d.url,
      title: d.title,
      sourceType: d.sourceType,
      content: d.text,
      score: keywordScore(cleanQuery, d)
    }))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (scored.length > 0) return scored;

  // If no direct keyword hit (e.g. non-English query in Hindi/Gujarati),
  // provide core catalog & policy docs so Gemini can still answer accurately.
  return docs.slice(0, limit).map((d) => ({
    url: d.url,
    title: d.title,
    sourceType: d.sourceType,
    content: d.text,
    score: 0.1
  }));
}

export async function searchKnowledge({ query, limit = 6, settings = {} }) {
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery) return [];

  const chunkCount = await KnowledgeChunk.estimatedDocumentCount();
  if (chunkCount === 0 || backgroundIndexPromise) {
    if (chunkCount === 0) {
      triggerBackgroundCatalogIndex(settings);
    }
    return searchLiveStoreDocs(cleanQuery, limit);
  }

  const queryEmbedding = await generateEmbedding(cleanQuery, settings);

  // If we have a query embedding, rank chunks with embeddings by cosine similarity
  if (queryEmbedding.length > 0) {
    const embeddedChunks = await KnowledgeChunk.find({
      "embedding.0": { $exists: true }
    })
      .select("url title sourceType content embedding")
      .lean();

    if (embeddedChunks.length > 0) {
      const scored = embeddedChunks
        .map((chunk) => ({
          url: chunk.url,
          title: chunk.title,
          sourceType: chunk.sourceType,
          content: chunk.content,
          score: cosineSimilarity(queryEmbedding, chunk.embedding)
        }))
        .filter((c) => c.score > 0.15)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      if (scored.length > 0) return scored;
    }
  }

  // Fallback 1: MongoDB text search
  try {
    const textMatches = await KnowledgeChunk.find(
      { $text: { $search: cleanQuery } },
      { score: { $meta: "textScore" } }
    )
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .select("url title sourceType content")
      .lean();

    if (textMatches.length > 0) {
      return textMatches.map((c) => ({
        url: c.url,
        title: c.title,
        sourceType: c.sourceType,
        content: c.content,
        score: c.score || 1
      }));
    }
  } catch {
    // Text index may not be ready; fall through to keyword scoring
  }

  // Fallback 2: In-memory keyword scoring
  const allChunks = await KnowledgeChunk.find({})
    .select("url title sourceType content")
    .limit(250)
    .lean();

  const keywordMatches = allChunks
    .map((c) => ({
      url: c.url,
      title: c.title,
      sourceType: c.sourceType,
      content: c.content,
      score: keywordScore(cleanQuery, c)
    }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (keywordMatches.length > 0) return keywordMatches;

  return searchLiveStoreDocs(cleanQuery, limit);
}
