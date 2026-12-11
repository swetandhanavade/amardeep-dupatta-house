import React from "react";
import { Link } from "react-router-dom";
import { Award, MapPin, Sparkles } from "lucide-react";
import "./About.css";

export default function About() {
  return (
    <main className="container section-pad">
      <div className="about-hero-grid">
        <div className="info-page" style={{ minHeight: "auto", maxWidth: "none" }}>
          <span className="eyebrow">A LOVE FOR INDIAN TEXTILES</span>
          <h1>
            Tradition, thoughtfully <span>reimagined.</span>
          </h1>
          <p>
            Amardeep Dupatta House celebrates the colour, craft, and character of
            Indian ethnic wear. From our flagship boutique at Kashi Market, Ring
            Road, Surat, we curate authentic Banarasi zari, hand-tied Bandhani,
            Phulkari, Chanderi, and bridal embroidered dupattas for weddings,
            festivals, and everyday elegance.
          </p>
          <p>
            Our purpose is simple: help you discover a drape that feels
            unmistakably yours, backed by decades of textile trust and warm
            personal styling assistance at every step.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 22 }}>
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
            src="/images/cream-embroidered-dupatta-model.jfif"
            alt="Amardeep Dupatta House Heritage Drape"
          />
        </div>
      </div>

      <div className="about-pillars">
        <article className="about-pillar-card">
          <Award size={22} />
          <h3>Authentic Craftsmanship</h3>
          <p>
            Every weave is inspected for fine threadwork, rich colour fastness,
            and graceful 2.5-meter drape proportions.
          </p>
        </article>

        <article className="about-pillar-card">
          <Sparkles size={22} />
          <h3>Curated Bridal &amp; Festive Edits</h3>
          <p>
            From royal sindoori bridal borders to featherlight organza florals,
            find pieces tailored for every ceremony.
          </p>
        </article>

        <article className="about-pillar-card">
          <MapPin size={22} />
          <h3>Surat Heritage, Pan-India Reach</h3>
          <p>
            Rooted in Kashi Market, Surat with fast Pan-India dispatch, Free
            Shipping above ₹999, and Cash on Delivery.
          </p>
        </article>
      </div>
    </main>
  );
}
