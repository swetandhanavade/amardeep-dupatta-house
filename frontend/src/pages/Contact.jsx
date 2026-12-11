import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, Clock } from "lucide-react";
import "./Contact.css";

export default function Contact() {
  return <main className="contact-page container section-pad">
    <div className="contact-heading"><span className="eyebrow">WE ARE HERE TO HELP</span><h1>Let's find your <span>perfect drape.</span></h1><p>For product enquiries, styling assistance and order support, connect with the Amardeep team.</p></div>
    <div className="contact-layout">
      <div className="contact-details">
        <div><Phone/><section><b>Call / WhatsApp</b><a href="tel:+918696386967">+91 86963 86967</a><a href="https://wa.me/918696386967" target="_blank" rel="noreferrer">Chat with us on WhatsApp</a></section></div>
        <div><MapPin/><section><b>Visit our store</b><span>Kashi Market, Ring Road, Surat, Gujarat, India</span><a href="https://www.google.com/maps/search/?api=1&query=Kashi+Market+Ring+Road+Surat+Gujarat+India" target="_blank" rel="noreferrer">Get directions ↗</a></section></div>
        <div><Clock/><section><b>Store assistance</b><span>Contact us for current store hours and product availability.</span></section></div>
      </div>
      <div className="contact-map"><iframe title="Amardeep Dupatta House map" src="https://www.google.com/maps?q=Kashi%20Market%2C%20Ring%20Road%2C%20Surat%2C%20Gujarat%2C%20India&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/><a className="btn btn-dark" href="https://www.google.com/maps/search/?api=1&query=Kashi+Market+Ring+Road+Surat+Gujarat+India" target="_blank" rel="noreferrer">OPEN IN GOOGLE MAPS ↗</a></div>
    </div>
    <div className="contact-bottom"><Link className="btn btn-outline-light" to="/products">CONTINUE SHOPPING</Link></div>
  </main>;
}
