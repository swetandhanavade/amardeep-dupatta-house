
import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">

      <div className="footer-cta">
        <div>
          <span className="eyebrow">THE AMARDEEP EXPERIENCE</span>
          <h2>
            Find the drape that tells <i>your story.</i>
          </h2>
        </div>

        <a
          className="btn btn-gold"
          href="https://wa.me/918696386967"
          target="_blank"
          rel="noreferrer"
        >
          CHAT WITH US ↗
        </a>
      </div>

      <div className="container footer-grid">

        {/* BRAND */}
        <div>
          <Link to="/" className="footer-brand-logo">
            <img
              src="/amardeep-logo.png"
              alt="Amardeep Dupatta House"
            />
          </Link>

          <p>
            Celebrating the beauty of Indian textiles,
            one timeless drape at a time.
          </p>
        </div>

        {/* EXPLORE */}
        <div>
          <h4>EXPLORE</h4>
          <Link to="/products">Shop Collection</Link>
          <Link to="/about">Our Story</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        {/* ACCOUNT */}
        <div>
          <h4>YOUR ACCOUNT</h4>
          <Link to="/account">My Account</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Shopping Bag</Link>
        </div>

        {/* CONTACT */}
        <div>
          <h4>VISIT / CONTACT</h4>

          <p>
            Kashi Market, Ring Road, Surat,
            Gujarat, India
          </p>

          <a href="tel:+918696386967">
            +91 86963 86967
          </a>

          <a
            href="https://wa.me/918696386967"
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp Concierge
          </a>

          <a
            href="https://www.google.com/maps/search/?api=1&query=Kashi+Market+Ring+Road+Surat+Gujarat+India"
            target="_blank"
            rel="noreferrer"
          >
            Store location ↗
          </a>
        </div>

      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Amardeep Dupatta House.
        All rights reserved.
        <span>Crafted with tradition.</span>
      </div>

    </footer>
  );
}
