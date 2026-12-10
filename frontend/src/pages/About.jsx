import React from "react";
import { Link } from "react-router-dom";
import "./About.css";

export default function About() {
  return (
    <main className="info-page container section-pad">
      <span className="eyebrow">A LOVE FOR INDIAN TEXTILES</span>
      <h1>
        Tradition, thoughtfully <i>reimagined.</i>
      </h1>
      <p>
        Amardeep Dupatta House celebrates the colour, craft, and character of
        Indian ethnic wear. From our flagship boutique at Kashi Market, Surat,
        we bring together authentic Banarasi zari, hand-tied Bandhani, Phulkari,
        and bridal embroidered dupattas for weddings, festivals, and everyday
        moments worth dressing up for.
      </p>
      <p>
        Our purpose is simple: help you find a drape that feels unmistakably
        yours, backed by decades of textile trust and warm personal assistance
        at every step.
      </p>
      <Link className="btn btn-dark" to="/products" style={{ marginTop: 18 }}>
        Explore Our Collection
      </Link>
    </main>
  );
}
