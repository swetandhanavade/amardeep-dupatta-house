import "./Footer.css";
import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-concierge-band">
        <div className="container footer-concierge-inner">
          <div>
            <span className="eyebrow">THE AMARDEEP STYLING CONCIERGE</span>
            <h2>
              Find the drape that tells <span>your story.</span>
            </h2>
          </div>

          <a
            className="btn btn-gold"
            href="https://wa.me/918696386967"
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={16} />
            Chat on WhatsApp ↗
          </a>
        </div>
      </div>

      <div className="container footer-main-grid">
        <div>
          <Link to="/" className="footer-brand-logo">
            <img src="/amardeep-logo.png" alt="Amardeep Dupatta House" />
          </Link>
          <p className="footer-about-text">
            Amardeep Dupatta House celebrates generations of Indian handloom
            heritage—bringing timeless Banarasi, Bandhani, Phulkari, and bridal
            drapes to wardrobes across India.
          </p>
          <div className="footer-trust-pills">
            <span>COD Available</span>
            <span>Free Shipping ₹999+</span>
            <span>Authentic Craft</span>
          </div>
        </div>

        <div className="footer-col">
          <h4>Shop by Edit</h4>
          <div className="footer-links">
            <Link to="/products?collection=New%20Arrivals">New Arrivals</Link>
            <Link to="/products?collection=Best%20Sellers">Best Sellers</Link>
            <Link to="/products?fabric=Banarasi">Banarasi Dupattas</Link>
            <Link to="/products?category=Bridal%20Dupatta">Bridal Edit</Link>
            <Link to="/products?category=Bandhani">Bandhani Collection</Link>
          </div>
        </div>

        <div className="footer-col">
          <h4>Customer Care</h4>
          <div className="footer-links">
            <Link to="/account">My Account & Orders</Link>
            <Link to="/wishlist">Saved Wishlist</Link>
            <Link to="/cart">Shopping Bag</Link>
            <Link to="/about">Our Heritage Story</Link>
            <Link to="/contact">Contact & Store</Link>
          </div>
        </div>

        <div className="footer-col">
          <h4>Visit Our Store</h4>
          <div className="footer-links">
            <span className="footer-contact-line">
              <MapPin size={15} />
              Kashi Market, Ring Road, Surat, Gujarat, India
            </span>
            <a href="tel:+918696386967" className="footer-contact-line">
              <Phone size={15} />
              +91 86963 86967
            </a>
            <a
              href="https://wa.me/918696386967"
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp Styling Concierge ↗
            </a>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Kashi+Market+Ring+Road+Surat+Gujarat+India"
              target="_blank"
              rel="noreferrer"
            >
              Get Store Directions ↗
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>
            © {new Date().getFullYear()} Amardeep Dupatta House. All rights reserved.
          </span>
          <span>Draped in Tradition · Dispatched Pan-India from Surat</span>
        </div>
      </div>
    </footer>
  );
}
