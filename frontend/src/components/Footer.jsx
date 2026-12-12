import "./Footer.css";
import React from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Instagram,
  Facebook,
  Youtube
} from "lucide-react";
import { imageUrl } from "../api";
import { useSiteConfig } from "../context/SiteConfigContext";
import { normalizeProductFilterUrl } from "../utils/productUrls";

export default function Footer() {
  const {
    theme,
    businessInfo,
    navigation,
    homepageSections
  } = useSiteConfig();

  const footerSection = homepageSections.find((s) => s.type === "footer");
  if (!footerSection || footerSection.visible === false) {
    return null;
  }

  const footerSettings = footerSection?.settings || {};
  const showConcierge = footerSettings.showConciergeBand !== false;
  const whatsappClean = String(
    businessInfo.whatsappNumber || "918696386967"
  ).replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${whatsappClean}`;
  const threshold = Number(businessInfo.freeShippingThreshold ?? 999);
  const columns = Array.isArray(navigation.footerColumns)
    ? navigation.footerColumns
    : [];
  const social = businessInfo.socialLinks || {};
  const trustPills = Array.isArray(footerSettings.trustPills)
    ? footerSettings.trustPills
    : [
        { id: "cod", text: "COD Available" },
        { id: "shipping", text: `Free Shipping ₹${threshold}+` },
        { id: "craft", text: "Authentic Craft" }
      ];

  const renderConciergeHeading = () => {
    const heading =
      footerSettings.conciergeHeading ||
      "Find the drape that tells your story.";
    const highlight = footerSettings.conciergeHighlight || "your story.";
    if (!highlight || !heading.includes(highlight)) return heading;
    const idx = heading.indexOf(highlight);
    return (
      <>
        {heading.slice(0, idx)}
        <span>{highlight}</span>
        {heading.slice(idx + highlight.length)}
      </>
    );
  };

  return (
    <footer
      className="site-footer"
      style={{
        ...(footerSection?.backgroundColor
          ? { backgroundColor: footerSection.backgroundColor }
          : {}),
        ...(footerSection?.textColor
          ? { color: footerSection.textColor }
          : {})
      }}
    >
      {showConcierge && (
        <div className="footer-concierge-band">
          <div className="container footer-concierge-inner">
            <div>
              <span className="eyebrow">
                {footerSettings.conciergeEyebrow ||
                  "THE AMARDEEP STYLING CONCIERGE"}
              </span>
              <h2>{renderConciergeHeading()}</h2>
            </div>

            <a
              className="btn btn-gold"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={16} />
              {footerSettings.conciergeButtonText || "Chat on WhatsApp ↗"}
            </a>
          </div>
        </div>
      )}

      <div className="container footer-main-grid">
        <div>
          <Link to="/" className="footer-brand-logo">
            <img
              src={imageUrl(theme.logoUrl || "/amardeep-logo.png")}
              alt={businessInfo.brandName || "Amardeep Dupatta House"}
            />
          </Link>
          <p className="footer-about-text">{businessInfo.aboutSummary}</p>
          {trustPills.length > 0 && (
            <div className="footer-trust-pills">
              {trustPills.map((pill, index) => (
                <span key={pill.id || `${pill.text}-${index}`}>{pill.text}</span>
              ))}
            </div>
          )}

          {(social.instagram || social.facebook || social.youtube) && (
            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 14,
                alignItems: "center"
              }}
            >
              {social.instagram && (
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  style={{ opacity: 0.85 }}
                >
                  <Instagram size={18} />
                </a>
              )}
              {social.facebook && (
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  style={{ opacity: 0.85 }}
                >
                  <Facebook size={18} />
                </a>
              )}
              {social.youtube && (
                <a
                  href={social.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  style={{ opacity: 0.85 }}
                >
                  <Youtube size={18} />
                </a>
              )}
            </div>
          )}
        </div>

        {columns.map((col) => (
          <div className="footer-col" key={col.id || col.title}>
            <h4>{col.title}</h4>
            <div className="footer-links">
              {(col.links || [])
                .filter((l) => l.visible !== false)
                .map((link) => (
                  <Link
                    key={link.id || link.label}
                    to={normalizeProductFilterUrl(link.url || "/")}
                  >
                    {link.label}
                  </Link>
                ))}
            </div>
          </div>
        ))}

        <div className="footer-col">
          <h4>Visit Our Store</h4>
          <div className="footer-links">
            <span className="footer-contact-line">
              <MapPin size={15} />
              {businessInfo.address}
            </span>
            <a
              href={`tel:${String(businessInfo.phone || "").replace(/\s+/g, "")}`}
              className="footer-contact-line"
            >
              <Phone size={15} />
              {businessInfo.phone}
            </a>
            {businessInfo.email && (
              <a
                href={`mailto:${businessInfo.email}`}
                className="footer-contact-line"
              >
                <Mail size={15} />
                {businessInfo.email}
              </a>
            )}
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              WhatsApp Styling Concierge ↗
            </a>
            {businessInfo.mapDirectionsUrl && (
              <a
                href={businessInfo.mapDirectionsUrl}
                target="_blank"
                rel="noreferrer"
              >
                Get Store Directions ↗
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>
            © {new Date().getFullYear()}{" "}
            {businessInfo.copyrightText ||
              `${businessInfo.brandName}. All rights reserved.`}
          </span>
          <span>{businessInfo.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
