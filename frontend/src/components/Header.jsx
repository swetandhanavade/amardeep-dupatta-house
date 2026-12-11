import "./Header.css";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Search,
  UserRound,
  ShoppingBag,
  Heart,
  Menu,
  X,
  ChevronDown,
  Sparkles
} from "lucide-react";

import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import {
  COLOR_PALETTE,
  FABRICS,
  OCCASIONS,
  FALLBACK_PRODUCTS,
  formatINR,
  getProductColors,
  getProductFabrics
} from "../utils/productHelpers";

export default function Header() {
  const { cartCount, wishlist, user, openCart } = useStore();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState("fabric");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Predictive search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [catalog, setCatalog] = useState([]);

  const headerRef = useRef(null);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Load products once for instant predictive search
  useEffect(() => {
    let mounted = true;
    api
      .get("/products")
      .then((res) => {
        if (!mounted) return;
        const list = res.data?.products || [];
        setCatalog(list.length > 0 ? list : FALLBACK_PRODUCTS);
      })
      .catch(() => {
        if (mounted) setCatalog(FALLBACK_PRODUCTS);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Close predictive dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setSearchFocused(false);
        setActiveMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const predictiveResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return catalog
      .filter((p) => p.isActive !== false)
      .filter((p) => {
        const fabrics = getProductFabrics(p).join(" ").toLowerCase();
        const colors = getProductColors(p).join(" ").toLowerCase();
        return (
          (p.name || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q) ||
          fabrics.includes(q) ||
          colors.includes(q)
        );
      })
      .slice(0, 5);
  }, [catalog, searchQuery]);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchFocused(false);
    setMobileSearchOpen(false);
    navigate(`/products?search=${encodeURIComponent(q)}`);
  };

  const handleMenuEnter = (menuKey) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActiveMenu(menuKey);
  };

  const handleMenuLeave = () => {
    closeTimerRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 140);
  };

  const closeAll = () => {
    setActiveMenu(null);
    setMobileOpen(false);
    setSearchFocused(false);
    setMobileSearchOpen(false);
  };

  const renderSearchInput = () => (
    <div className="predictive-search-wrap">
      <form className="search-input-box" onSubmit={submitSearch}>
        <Search size={16} />
        <input
          type="search"
          value={searchQuery}
          onFocus={() => setSearchFocused(true)}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setSearchFocused(true);
          }}
          placeholder="Search dupattas, fabrics..."
          aria-label="Search dupattas"
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => setSearchQuery("")}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </form>

      {searchFocused && searchQuery.trim().length > 0 && (
        <div className="predictive-dropdown" role="listbox">
          <div className="predictive-header">
            Matching Dupattas ({predictiveResults.length})
          </div>

          {predictiveResults.length > 0 ? (
            <>
              {predictiveResults.map((p) => (
                <Link
                  key={p._id}
                  to={`/product/${p.slug || p._id}`}
                  className="predictive-item"
                  onClick={closeAll}
                >
                  <img
                    src={imageUrl(p.image)}
                    alt={p.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/red-embroidered-dupatta.jfif";
                    }}
                  />
                  <div className="predictive-item-info">
                    <b>{p.name}</b>
                    <small>{p.category}</small>
                  </div>
                  <span className="predictive-item-price">
                    {formatINR(p.price)}
                  </span>
                </Link>
              ))}

              <button
                type="button"
                className="predictive-footer"
                onClick={submitSearch}
              >
                View all results for "{searchQuery.trim()}" →
              </button>
            </>
          ) : (
            <div className="predictive-empty">
              No exact match for "{searchQuery.trim()}". Try "Bridal", "Banarasi", or "Red".
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="announcement-bar">
        <span>✦</span>
        Free Shipping Across India on Orders Above ₹999 &nbsp;|&nbsp; Cash on Delivery Available
        <span>✦</span>
      </div>

      <header
        ref={headerRef}
        className={`site-header ${scrolled ? "scrolled" : ""}`}
      >
        <div className="container header-main">
          {/* LEFT: Mobile toggle + Desktop Predictive Search */}
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            <div className="header-desktop-search">{renderSearchInput()}</div>
          </div>

          {/* CENTER: Brand Logo */}
          <Link
            to="/"
            className="brand-logo-link"
            aria-label="Amardeep Dupatta House Home"
            onClick={closeAll}
          >
            <img src="/amardeep-logo.png" alt="Amardeep Dupatta House" />
          </Link>

          {/* RIGHT: Search (mobile), Wishlist, Account, Bag Drawer */}
          <div className="header-right">
            <button
              type="button"
              className="header-icon-btn mobile-search-toggle"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
            >
              {mobileSearchOpen ? <X size={20} /> : <Search size={20} />}
            </button>

            <Link
              to="/wishlist"
              className="header-icon-btn"
              aria-label={`Wishlist (${wishlist.length})`}
              onClick={closeAll}
            >
              <Heart size={20} />
              {wishlist.length > 0 && (
                <span className="header-badge">{wishlist.length}</span>
              )}
            </Link>

            <Link
              to="/account"
              className="header-icon-btn"
              aria-label={user ? `Account (${user.name})` : "Sign in"}
              onClick={closeAll}
            >
              <UserRound size={20} />
            </Link>

            <button
              type="button"
              className="header-icon-btn"
              onClick={openCart}
              aria-label={`Shopping bag (${cartCount} items)`}
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="header-badge">{cartCount}</span>
              )}
            </button>
          </div>
        </div>

        {/* MOBILE EXPANDABLE SEARCH */}
        <div className={`mobile-search-bar ${mobileSearchOpen ? "open" : ""}`}>
          {renderSearchInput()}
        </div>

        {/* DESKTOP MEGA-MENU BAR */}
        <nav
          className="desktop-nav-bar"
          aria-label="Main navigation"
          onMouseLeave={handleMenuLeave}
        >
          <div className="container desktop-nav-inner">
            <div
              className="nav-item-wrapper"
              onMouseEnter={() => handleMenuEnter("fabric")}
            >
              <button
                type="button"
                className={`nav-item-btn ${activeMenu === "fabric" ? "open" : ""}`}
                onClick={() =>
                  setActiveMenu(activeMenu === "fabric" ? null : "fabric")
                }
              >
                Shop by Fabric
                <ChevronDown size={14} />
              </button>
            </div>

            <div
              className="nav-item-wrapper"
              onMouseEnter={() => handleMenuEnter("occasion")}
            >
              <button
                type="button"
                className={`nav-item-btn ${activeMenu === "occasion" ? "open" : ""}`}
                onClick={() =>
                  setActiveMenu(activeMenu === "occasion" ? null : "occasion")
                }
              >
                Shop by Occasion
                <ChevronDown size={14} />
              </button>
            </div>

            <div
              className="nav-item-wrapper"
              onMouseEnter={() => handleMenuEnter("color")}
            >
              <button
                type="button"
                className={`nav-item-btn ${activeMenu === "color" ? "open" : ""}`}
                onClick={() =>
                  setActiveMenu(activeMenu === "color" ? null : "color")
                }
              >
                Shop by Color
                <ChevronDown size={14} />
              </button>
            </div>

            <NavLink
              to="/products?collection=New%20Arrivals"
              className="nav-item-link"
              onMouseEnter={() => setActiveMenu(null)}
              onClick={closeAll}
            >
              <Sparkles size={13} />
              New Arrivals
            </NavLink>

            <NavLink
              to="/products?collection=Best%20Sellers"
              className="nav-item-link"
              onMouseEnter={() => setActiveMenu(null)}
              onClick={closeAll}
            >
              Best Sellers
            </NavLink>

            <NavLink
              to="/products"
              className="nav-item-link"
              onMouseEnter={() => setActiveMenu(null)}
              onClick={closeAll}
            >
              All Dupattas
            </NavLink>

            <NavLink
              to="/about"
              className="nav-item-link"
              onMouseEnter={() => setActiveMenu(null)}
              onClick={closeAll}
            >
              About
            </NavLink>

            <NavLink
              to="/contact"
              className="nav-item-link"
              onMouseEnter={() => setActiveMenu(null)}
              onClick={closeAll}
            >
              Contact
            </NavLink>

            {/* MEGA MENU DROPDOWN PANEL */}
            {activeMenu && (
              <div
                className="mega-menu-panel"
                onMouseEnter={() => handleMenuEnter(activeMenu)}
              >
                {activeMenu === "fabric" && (
                  <div className="mega-menu-grid">
                    <div className="mega-menu-col">
                      <h4>Handloom & Heritage Fabrics</h4>
                      <div className="mega-links-two-col">
                        {FABRICS.map((fabric) => (
                          <Link
                            key={fabric}
                            to={`/products?fabric=${encodeURIComponent(fabric)}`}
                            className="mega-link-btn"
                            onClick={closeAll}
                          >
                            {fabric} Dupattas
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="mega-menu-col">
                      <h4>Signature Categories</h4>
                      <div className="mega-links-two-col">
                        <Link to="/collections/bridal-dupatta" className="mega-link-btn" onClick={closeAll}>
                          Bridal Dupatta
                        </Link>
                        <Link to="/collections/bandhani" className="mega-link-btn" onClick={closeAll}>
                          Bandhani
                        </Link>
                        <Link to="/collections/floral-dupatta" className="mega-link-btn" onClick={closeAll}>
                          Floral Dupatta
                        </Link>
                        <Link to="/collections/red-net-dupatta" className="mega-link-btn" onClick={closeAll}>
                          Red Net Dupatta
                        </Link>
                      </div>
                    </div>

                    <Link
                      to="/products?fabric=Banarasi"
                      className="mega-featured-card"
                      onClick={closeAll}
                    >
                      <img src="/images/red-embroidered-dupatta.jfif" alt="Banarasi Bridal Edit" />
                      <div>
                        <b>The Banarasi Zari Edit</b>
                        <span>Heirloom weaves crafted for grandeur →</span>
                      </div>
                    </Link>
                  </div>
                )}

                {activeMenu === "occasion" && (
                  <div className="mega-menu-grid">
                    <div className="mega-menu-col">
                      <h4>Curated by Occasion</h4>
                      <div className="mega-links-two-col">
                        {OCCASIONS.map((occ) => (
                          <Link
                            key={occ}
                            to={`/products?occasion=${encodeURIComponent(occ)}`}
                            className="mega-link-btn"
                            onClick={closeAll}
                          >
                            {occ} Collection
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="mega-menu-col">
                      <h4>Craft & Workmanship</h4>
                      <div className="mega-links-two-col">
                        <Link to="/products?craft=Zari" className="mega-link-btn" onClick={closeAll}>
                          Zari Work
                        </Link>
                        <Link to="/products?craft=Gota%20Patti" className="mega-link-btn" onClick={closeAll}>
                          Gota Patti
                        </Link>
                        <Link to="/products?craft=Embroidery" className="mega-link-btn" onClick={closeAll}>
                          Thread Embroidery
                        </Link>
                        <Link to="/products?craft=Mirror%20Work" className="mega-link-btn" onClick={closeAll}>
                          Mirror Work
                        </Link>
                      </div>
                    </div>

                    <Link
                      to="/products?occasion=Bridal"
                      className="mega-featured-card"
                      onClick={closeAll}
                    >
                      <img src="/images/red-embroidered-dupatta.jfif" alt="Bridal Dupattas" />
                      <div>
                        <b>Bridal & Wedding Trousseau</b>
                        <span>Auspicious reds, maroons & gold borders →</span>
                      </div>
                    </Link>
                  </div>
                )}

                {activeMenu === "color" && (
                  <div className="mega-menu-grid">
                    <div className="mega-menu-col">
                      <h4>Explore by Colour Palette</h4>
                      <div className="mega-links-two-col">
                        {COLOR_PALETTE.map((swatch) => (
                          <Link
                            key={swatch.name}
                            to={`/products?color=${encodeURIComponent(swatch.name)}`}
                            className="mega-link-btn"
                            onClick={closeAll}
                          >
                            <span
                              className="mega-color-dot"
                              style={{
                                background: swatch.hex,
                                border: swatch.border ? `1px solid ${swatch.border}` : "none"
                              }}
                            />
                            {swatch.name}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="mega-menu-col">
                      <h4>Trending Combinations</h4>
                      <div className="mega-links-two-col">
                        <Link to="/products?color=Red" className="mega-link-btn" onClick={closeAll}>
                          Bridal Red & Gold
                        </Link>
                        <Link to="/products?color=Ivory" className="mega-link-btn" onClick={closeAll}>
                          Ivory & Pastels
                        </Link>
                        <Link to="/products?color=Maroon" className="mega-link-btn" onClick={closeAll}>
                          Royal Maroon
                        </Link>
                        <Link to="/products?color=Pastel%20Pink" className="mega-link-btn" onClick={closeAll}>
                          Festive Rose & Rani
                        </Link>
                      </div>
                    </div>

                    <Link
                      to="/products?color=Ivory"
                      className="mega-featured-card"
                      onClick={closeAll}
                    >
                      <img src="/images/cream-embroidered-dupatta-model.jfif" alt="Ivory & Pastel Edit" />
                      <div>
                        <b>Ivory & Pastel Florals</b>
                        <span>Subtle daytime elegance →</span>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div
          className="mobile-drawer-overlay"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="mobile-drawer"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Mobile Navigation"
          >
            <div className="mobile-drawer-head">
              <span>Amardeep Menu</span>
              <button
                type="button"
                className="header-icon-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mobile-drawer-body">
              <button
                type="button"
                className="mobile-accordion-trigger"
                onClick={() =>
                  setMobileSection(mobileSection === "fabric" ? "" : "fabric")
                }
              >
                Shop by Fabric
                <ChevronDown size={16} />
              </button>
              {mobileSection === "fabric" && (
                <div className="mobile-accordion-list">
                  {FABRICS.map((fabric) => (
                    <Link
                      key={fabric}
                      to={`/products?fabric=${encodeURIComponent(fabric)}`}
                      onClick={closeAll}
                    >
                      {fabric}
                    </Link>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="mobile-accordion-trigger"
                onClick={() =>
                  setMobileSection(mobileSection === "occasion" ? "" : "occasion")
                }
              >
                Shop by Occasion
                <ChevronDown size={16} />
              </button>
              {mobileSection === "occasion" && (
                <div className="mobile-accordion-list">
                  {OCCASIONS.map((occ) => (
                    <Link
                      key={occ}
                      to={`/products?occasion=${encodeURIComponent(occ)}`}
                      onClick={closeAll}
                    >
                      {occ}
                    </Link>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="mobile-accordion-trigger"
                onClick={() =>
                  setMobileSection(mobileSection === "color" ? "" : "color")
                }
              >
                Shop by Color
                <ChevronDown size={16} />
              </button>
              {mobileSection === "color" && (
                <div className="mobile-accordion-list">
                  {COLOR_PALETTE.map((c) => (
                    <Link
                      key={c.name}
                      to={`/products?color=${encodeURIComponent(c.name)}`}
                      onClick={closeAll}
                    >
                      <span
                        className="mega-color-dot"
                        style={{
                          background: c.hex,
                          border: c.border
                            ? `1px solid ${c.border}`
                            : "1px solid rgba(0, 0, 0, 0.12)"
                        }}
                      />
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}

              <Link
                to="/products?collection=New%20Arrivals"
                className="mobile-nav-link"
                onClick={closeAll}
              >
                New Arrivals
              </Link>
              <Link
                to="/products?collection=Best%20Sellers"
                className="mobile-nav-link"
                onClick={closeAll}
              >
                Best Sellers
              </Link>
              <Link to="/products" className="mobile-nav-link" onClick={closeAll}>
                All Dupattas
              </Link>
              <Link to="/wishlist" className="mobile-nav-link" onClick={closeAll}>
                Wishlist ({wishlist.length})
              </Link>
              <Link to="/account" className="mobile-nav-link" onClick={closeAll}>
                My Account
              </Link>
              <Link to="/about" className="mobile-nav-link" onClick={closeAll}>
                Our Heritage
              </Link>
              <Link to="/contact" className="mobile-nav-link" onClick={closeAll}>
                Contact & Store
              </Link>

              <a
                href="https://wa.me/918696386967"
                target="_blank"
                rel="noreferrer"
                className="btn btn-dark mobile-drawer-cta"
              >
                WhatsApp Styling Help
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
