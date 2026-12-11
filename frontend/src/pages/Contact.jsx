import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, Clock, Mail } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import "./Contact.css";

export default function Contact() {
  const { businessInfo } = useSiteConfig();

  const whatsappClean = String(
    businessInfo.whatsappNumber || "918696386967"
  ).replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${whatsappClean}`;
  const telHref = `tel:${String(businessInfo.phone || "").replace(/\s+/g, "")}`;

  return (
    <main className="contact-page container section-pad">
      <div className="contact-heading">
        <span className="eyebrow">WE ARE HERE TO HELP</span>
        <h1>
          Let's find your <span>perfect drape.</span>
        </h1>
        <p>
          For product enquiries, styling assistance and order support, connect
          with the {businessInfo.brandName || "Amardeep"} team.
        </p>
      </div>

      <div className="contact-layout">
        <div className="contact-details">
          <div>
            <Phone />
            <section>
              <b>Call / WhatsApp</b>
              <a href={telHref}>{businessInfo.phone}</a>
              <a href={whatsappUrl} target="_blank" rel="noreferrer">
                Chat with us on WhatsApp
              </a>
            </section>
          </div>

          {businessInfo.email && (
            <div>
              <Mail />
              <section>
                <b>Email support</b>
                <a href={`mailto:${businessInfo.email}`}>
                  {businessInfo.email}
                </a>
              </section>
            </div>
          )}

          <div>
            <MapPin />
            <section>
              <b>Visit our store</b>
              <span>{businessInfo.address}</span>
              {businessInfo.mapDirectionsUrl && (
                <a
                  href={businessInfo.mapDirectionsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Get directions ↗
                </a>
              )}
            </section>
          </div>

          <div>
            <Clock />
            <section>
              <b>Store assistance</b>
              <span>
                {businessInfo.storeHours ||
                  "Contact us for current store hours and product availability."}
              </span>
            </section>
          </div>
        </div>

        <div className="contact-map">
          <iframe
            title={`${businessInfo.brandName} map`}
            src={businessInfo.mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          {businessInfo.mapDirectionsUrl && (
            <a
              className="btn btn-dark"
              href={businessInfo.mapDirectionsUrl}
              target="_blank"
              rel="noreferrer"
            >
              OPEN IN GOOGLE MAPS ↗
            </a>
          )}
        </div>
      </div>

      <div className="contact-bottom">
        <Link className="btn btn-outline-light" to="/products">
          CONTINUE SHOPPING
        </Link>
      </div>
    </main>
  );
}
