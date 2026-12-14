import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, MapPin, ShieldCheck } from "lucide-react";
import api, { imageUrl } from "../api";
import "./About.css";

const DEFAULT_ABOUT = {
  eyebrow: "A LOVE FOR INDIAN TEXTILES",
  title: "Tradition, thoughtfully reimagined.",
  heroImage: "/images/cream-embroidered-dupatta-model.jfif",
  content:
    "Amardeep Dupatta House celebrates the colour, craft, and character of Indian ethnic wear. From our flagship boutique at Kashi Market, Ring Road, Surat, we curate authentic Banarasi zari, hand-tied Bandhani, Phulkari, Chanderi, and bridal embroidered dupattas for weddings, festivals, and everyday elegance.\n\nOur purpose is simple: help you discover a drape that feels unmistakably yours, backed by decades of textile trust and warm personal styling assistance at every step.",
  highlights: [
    {
      icon: "Award",
      title: "Authentic Craftsmanship",
      description:
        "Every weave is inspected for fine threadwork, rich colour fastness, and graceful 2.5-meter drape proportions."
    },
    {
      icon: "ShieldCheck",
      title: "Curated Bridal & Festive Edits",
      description:
        "From royal sindoori bridal borders to featherlight organza florals, find pieces tailored for every ceremony."
    },
    {
      icon: "MapPin",
      title: "Surat Heritage, Pan-India Reach",
      description:
        "Rooted in Kashi Market, Surat with fast Pan-India dispatch, Free Shipping above ₹999, and Cash on Delivery."
    }
  ]
};

const ICON_MAP = {
  Award,
  ShieldCheck,
  MapPin
};

export default function About() {
  const [page, setPage] = useState(DEFAULT_ABOUT);

  useEffect(() => {
    let active = true;
    api
      .get("/pages/about")
      .then((res) => {
        if (!active || !res.data?.page) return;
        setPage((prev) => ({
          ...prev,
          ...res.data.page,
          highlights:
            res.data.page.highlights?.length > 0
              ? res.data.page.highlights
              : prev.highlights
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const paragraphs = String(page.content || DEFAULT_ABOUT.content)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main className="container section-pad">
      <div className="about-hero-grid">
        <div
          className="info-page"
          style={{ minHeight: "auto", maxWidth: "none" }}
        >
          {page.eyebrow && <span className="eyebrow">{page.eyebrow}</span>}
          <h1>{page.title}</h1>
          {paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              marginTop: 22
            }}
          >
            <Link className="btn btn-dark" to="/products">
              Explore Our Collection
            </Link>
            <Link className="btn btn-outline-light" to="/contact">
              Visit Our Surat Store
            </Link>
          </div>
        </div>

        <div className="about-media-card">
          <img
            src={imageUrl(
              page.heroImage || "/images/cream-embroidered-dupatta-model.jfif"
            )}
            alt="Amardeep Dupatta House Heritage Drape"
          />
        </div>
      </div>

      <div className="about-pillars">
        {(page.highlights || DEFAULT_ABOUT.highlights).map((item, idx) => {
          const Icon = ICON_MAP[item.icon] || Award;
          return (
            <article className="about-pillar-card" key={idx}>
              <Icon size={22} />
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          );
        })}
      </div>

      {(page.sections || []).length > 0 && (
        <div style={{ marginTop: 36, display: "grid", gap: 18 }}>
          {page.sections.map((sec, idx) => (
            <div
              key={idx}
              style={{
                background: "#fff",
                border: "1px solid var(--line, #e8dfd1)",
                borderRadius: 8,
                padding: 22
              }}
            >
              <h3 style={{ marginTop: 0 }}>{sec.heading}</h3>
              <p style={{ marginBottom: 0 }}>{sec.body}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
