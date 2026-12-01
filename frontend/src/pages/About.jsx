import React from "react";
import { Link } from "react-router-dom";
import "./About.css";

export default function About() {
  return <main className="info-page container section-pad"><span className="eyebrow">A LOVE FOR INDIAN TEXTILES</span><h1>Tradition, thoughtfully <i>reimagined.</i></h1><p>Amardeep Dupatta House celebrates the colour, craft and character of Indian ethnic wear. We bring together beautiful dupattas for weddings, festivals, family gatherings and everyday moments worth dressing up for.</p><p>Our purpose is simple: help you find a drape that feels like you, with warm personal assistance at every step.</p><Link className="btn btn-dark" to="/products">EXPLORE OUR COLLECTION</Link></main>;
}
