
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
  Sparkles,
} from "lucide-react";

import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import { useSiteConfig } from "../context/SiteConfigContext";
import {
  COLOR_PALETTE,
  FALLBACK_PRODUCTS,
  formatINR,
  getProductColors,
  getProductFabrics,
} from "../utils/productHelpers";
import { normalizeProductFilterUrl } from "../utils/productUrls";

// FALLBACK CATEGORY MENU
const FALLBACK_CATEGORY_ITEMS = [
  "Bridal Dupatta",
  "Bandhani",
  "Designer Dupatta",
  "Floral Dupatta",
  "White Embroidery",
  "Red Net Dupatta",
  "Party Wear",
];

// Convert names into clean URL slugs.
const slugify = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function Header() {
  const { cartCount, wishlist, user, openCart } = useStore();
  const {
    theme,
    businessInfo,
    navigation,
    homepageSections,
    categories
  } = useSiteConfig();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState("fabric");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [catalog, setCatalog] = useState([]);

  const headerRef = useRef(null);
  const closeTimerRef = useRef(null);

  // Scroll effect.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Load products for predictive search and Occasion menu.
  useEffect(() => {
    let mounted = true;

    api
      .get("/products")
      .then((res) => {
        if (!mounted) return;

        const data = res.data;

        const list = Array.isArray(data)
          ? data
          : data?.products || data?.data || [];

        setCatalog(list.length > 0 ? list : FALLBACK_PRODUCTS || []);
      })
      .catch((error) => {
        console.error("Header products loading error:", error);

        if (mounted) {
          setCatalog(FALLBACK_PRODUCTS || []);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Close dropdowns when clicking outside the header.
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setSearchFocused(false);
        setActiveMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Clear menu close timer when component unmounts.
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Active products.
  const activeProducts = useMemo(() => {
    return catalog.filter((product) => product.isActive !== false);
  }, [catalog]);

  // Predictive search results.
  const predictiveResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    if (!q) return [];

    return activeProducts
      .filter((p) => {
        const fabrics = getProductFabrics(p).join(" ").toLowerCase();
        const colors = getProductColors(p).join(" ").toLowerCase();

        return (
          (p.name || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q) ||
          (p.collection || "").toLowerCase().includes(q) ||
          fabrics.includes(q) ||
          colors.includes(q)
        );
      })
      .slice(0, 5);
  }, [activeProducts, searchQuery]);

  // Active products for Occasion menu.
  const occasionProducts = useMemo(() => {
    return activeProducts.filter(
      (product) =>
        product.name &&
        (product.slug || product._id)
    );
  }, [activeProducts]);

  // Get a real product image for the Occasion featured card.
  const occasionFeatureImage = useMemo(() => {
    const productWithImage = occasionProducts.find((product) => {
      return (
        product.image ||
        (Array.isArray(product.images) && product.images.length > 0)
      );
    });

    if (!productWithImage) return "";

    const productImage =
      productWithImage.image || productWithImage.images?.[0];

    return productImage ? imageUrl(productImage) : "";
  }, [occasionProducts]);

  // Search submit.
  const submitSearch = (e) => {
    e.preventDefault();

    const q = searchQuery.trim();

    if (!q) return;

    setSearchFocused(false);
    setMobileSearchOpen(false);
    setActiveMenu(null);

    navigate(`/products?search=${encodeURIComponent(q)}`);
  };

  // Mega menu handlers.
  const handleMenuEnter = (menuKey) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }

    setActiveMenu(menuKey);
  };

  const handleMenuLeave = () => {
    closeTimerRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 140);
  };

  // Close all menus.
  const closeAll = () => {
    setActiveMenu(null);
    setMobileOpen(false);
    setSearchFocused(false);
    setMobileSearchOpen(false);
  };

  // Product detail URL.
  const getProductUrl = (product) =>
    `/product/${product.slug || product._id}`;

  const announcementSec = homepageSections.find(
    (s) => s.type === "announcement_bar"
  );
  const headerSec = homepageSections.find((s) => s.type === "header");

  const showAnnouncement = Boolean(
    announcementSec && announcementSec.visible !== false
  );

  const announcementText =
    announcementSec?.settings?.text ||
    navigation.announcementBar?.text ||
    "✦ Free Shipping Across India on Orders Above ₹999 | Cash on Delivery Available ✦";

  const announcementLink =
    announcementSec?.settings?.link ||
    navigation.announcementBar?.link ||
    "";

  const announcementStyle = {
    ...(announcementSec?.backgroundColor
      ? { backgroundColor: announcementSec.backgroundColor }
      : navigation.announcementBar?.backgroundColor
      ? { backgroundColor: navigation.announcementBar.backgroundColor }
      : {}),
    ...(announcementSec?.textColor
      ? { color: announcementSec.textColor }
      : navigation.announcementBar?.textColor
      ? { color: navigation.announcementBar.textColor }
      : {}),
  };

  const showHeader = Boolean(headerSec && headerSec.visible !== false);
  const headerSettings = headerSec?.settings || {};

  const headerCategoryItems = useMemo(() => {
    if (categories && categories.length > 0) {
      return categories
        .filter((c) => c.showInHeader !== false)
        .map((c) => ({ name: c.name, slug: c.slug }));
    }
    return FALLBACK_CATEGORY_ITEMS.map((name) => ({
      name,
      slug: slugify(name),
    }));
  }, [categories]);

  const headerLinks = useMemo(() => {
    const links = Array.isArray(navigation.headerLinks)
      ? navigation.headerLinks
      : [];
    return links.filter((l) => l.visible !== false);
  }, [navigation.headerLinks]);

  const whatsappUrl = `https://wa.me/${String(
    businessInfo.whatsappNumber || "918696386967"
  ).replace(/\D/g, "")}`;

  // Search input component.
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
              {predictiveResults.map((p) => {
                const productImage = p.image || p.images?.[0];

                return (
                  <Link
                    key={p._id || p.slug || p.name}
                    to={getProductUrl(p)}
                    className="predictive-item"
                    onClick={closeAll}
                  >
                    <img
                      src={imageUrl(productImage)}
                      alt={p.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.style.visibility = "hidden";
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
                );
              })}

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
              No exact match for "{searchQuery.trim()}". Try
              "Bridal", "Banarasi", or "Red".
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* ANNOUNCEMENT BAR */}
      {showAnnouncement && (
        <div className="announcement-bar" style={announcementStyle}>
          {announcementLink ? (
            <Link
              to={normalizeProductFilterUrl(announcementLink)}
              style={{ color: "inherit" }}
            >
              {announcementText}
            </Link>
          ) : (
            announcementText
          )}
        </div>
      )}

      {showHeader && (
      <header
        ref={headerRef}
        className={`site-header ${scrolled ? "scrolled" : ""}`}
        style={{
          ...(headerSec?.backgroundColor
            ? { backgroundColor: headerSec.backgroundColor }
            : {}),
          ...(headerSec?.textColor
            ? { color: headerSec.textColor }
            : {}),
        }}
      >
        {/* HEADER MAIN */}
        <div className="container header-main">
          {/* LEFT */}
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            {headerSettings.showSearch !== false && (
              <div className="header-desktop-search">
                {renderSearchInput()}
              </div>
            )}
          </div>

          {/* CENTER: LOGO */}
          <Link
            to="/"
            className="brand-logo-link"
            aria-label={`${businessInfo.brandName || "Amardeep Dupatta House"} Home`}
            onClick={closeAll}
          >
            <img
              src={imageUrl(theme.logoUrl || "/amardeep-logo.png")}
              alt={businessInfo.brandName || "Amardeep Dupatta House"}
            />
          </Link>

          {/* RIGHT: HEADER ICONS */}
          <div className="header-right">
            {headerSettings.showSearch !== false && (
              <button
                type="button"
                className="header-icon-btn mobile-search-toggle"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Toggle search"
              >
                {mobileSearchOpen ? (
                  <X size={20} />
                ) : (
                  <Search size={20} />
                )}
              </button>
            )}

            {headerSettings.showWishlist !== false && (
              <Link
                to="/wishlist"
                className="header-icon-btn"
                aria-label={`Wishlist (${wishlist.length})`}
                onClick={closeAll}
              >
                <Heart size={20} />

                {wishlist.length > 0 && (
                  <span className="header-badge">
                    {wishlist.length}
                  </span>
                )}
              </Link>
            )}

            <Link
              to="/account"
              className="header-icon-btn"
              aria-label={user ? `Account (${user.name})` : "Sign in"}
              onClick={closeAll}
            >
              <UserRound size={20} />
            </Link>

            {headerSettings.showBag !== false && (
              <button
                type="button"
                className="header-icon-btn"
                onClick={openCart}
                aria-label={`Shopping cart (${cartCount} items)`}
              >
                <ShoppingBag size={20} />

                {cartCount > 0 && (
                  <span className="header-badge">{cartCount}</span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* MOBILE SEARCH */}
        {headerSettings.showSearch !== false && (
          <div
            className={`mobile-search-bar ${
              mobileSearchOpen ? "open" : ""
            }`}
          >
            {renderSearchInput()}
          </div>
        )}

        {/* DESKTOP NAVIGATION */}
        <nav
          className="desktop-nav-bar"
          aria-label="Main navigation"
          onMouseLeave={handleMenuLeave}
        >
          <div className="container desktop-nav-inner">
            {headerLinks.map((navItem) => {
              if (navItem.type === "mega_fabric") {
                return (
                  <div
                    key={navItem.id || navItem.label}
                    className="nav-item-wrapper"
                    onMouseEnter={() => handleMenuEnter("fabric")}
                  >
                    <button
                      type="button"
                      className={`nav-item-btn ${
                        activeMenu === "fabric" ? "open" : ""
                      }`}
                      onClick={() =>
                        setActiveMenu(
                          activeMenu === "fabric" ? null : "fabric"
                        )
                      }
                    >
                      {navItem.label}
                      <ChevronDown size={14} />
                    </button>
                  </div>
                );
              }
              if (navItem.type === "mega_occasion") {
                return (
                  <div
                    key={navItem.id || navItem.label}
                    className="nav-item-wrapper"
                    onMouseEnter={() => handleMenuEnter("occasion")}
                  >
                    <button
                      type="button"
                      className={`nav-item-btn ${
                        activeMenu === "occasion" ? "open" : ""
                      }`}
                      onClick={() =>
                        setActiveMenu(
                          activeMenu === "occasion" ? null : "occasion"
                        )
                      }
                    >
                      {navItem.label}
                      <ChevronDown size={14} />
                    </button>
                  </div>
                );
              }
              if (navItem.type === "mega_color") {
                return (
                  <div
                    key={navItem.id || navItem.label}
                    className="nav-item-wrapper"
                    onMouseEnter={() => handleMenuEnter("color")}
                  >
                    <button
                      type="button"
                      className={`nav-item-btn ${
                        activeMenu === "color" ? "open" : ""
                      }`}
                      onClick={() =>
                        setActiveMenu(
                          activeMenu === "color" ? null : "color"
                        )
                      }
                    >
                      {navItem.label}
                      <ChevronDown size={14} />
                    </button>
                  </div>
                );
              }
              return (
                <NavLink
                  key={navItem.id || navItem.label}
                  to={normalizeProductFilterUrl(navItem.url || "/products")}
                  className="nav-item-link"
                  onMouseEnter={() => setActiveMenu(null)}
                  onClick={closeAll}
                >
                  {navItem.label === "New Arrivals" && <Sparkles size={13} />}
                  {navItem.label}
                </NavLink>
              );
            })}

            {/* MEGA MENU */}
            {activeMenu && (
              <div
                className="mega-menu-panel"
                onMouseEnter={() => handleMenuEnter(activeMenu)}
              >
                {/* FABRIC MEGA MENU */}
                {activeMenu === "fabric" && (
                  <div className="mega-menu-grid">
                    <div className="mega-menu-col">
                      <h4>Explore Our Dupatta Collections</h4>

                      <div className="mega-links-two-col">
                        {headerCategoryItems.map((cat) => (
                          <Link
                            key={cat.slug || cat.name}
                            to={`/collections/${cat.slug}`}
                            className="mega-link-btn"
                            onClick={closeAll}
                          >
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <Link
                      to="/collections"
                      className="mega-featured-card"
                      onClick={closeAll}
                    >
                      <img
                        src="/images/red-embroidered-dupatta.jfif"
                        alt="Amardeep Dupatta Collections"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />

                      <div>
                        <b>Explore All Dupattas</b>
                        <span>
                          Discover our complete collection →
                        </span>
                      </div>
                    </Link>
                  </div>
                )}

                {/* OCCASION MEGA MENU */}
                {activeMenu === "occasion" && (
                  <div className="mega-menu-grid">
                    <div className="mega-menu-col">
                      <h4>Explore Our Dupatta Collection</h4>

                      <div className="mega-links-two-col">
                        {occasionProducts.map((product) => (
                          <Link
                            key={
                              product._id ||
                              product.slug ||
                              product.name
                            }
                            to={getProductUrl(product)}
                            className="mega-link-btn"
                            onClick={closeAll}
                          >
                            {product.name}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <Link
                      to="/collections"
                      className="mega-featured-card"
                      onClick={closeAll}
                    >
                      {occasionFeatureImage ? (
                        <img
                          src={occasionFeatureImage}
                          alt="Amardeep Dupatta Collection"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="mega-image-placeholder">
                          Amardeep Dupatta Collection
                        </div>
                      )}

                      <div>
                        <b>Explore All Collections</b>
                        <span>
                          Discover your favourite dupatta →
                        </span>
                      </div>
                    </Link>
                  </div>
                )}

                {/* COLOR MEGA MENU - NO TRENDING COMBINATIONS */}
                {activeMenu === "color" && (
                  <div className="mega-menu-grid">
                    <div className="mega-menu-col">
                      <h4>Explore by Colour Palette</h4>

                      <div className="mega-links-two-col">
                        {COLOR_PALETTE.map((swatch) => (
                          <Link
                            key={swatch.name}
                            to={`/colors/${slugify(swatch.name)}`}
                            className="mega-link-btn"
                            onClick={closeAll}
                          >
                            <span
                              className="mega-color-dot"
                              style={{
                                background: swatch.hex,
                                border: swatch.border
                                  ? `1px solid ${swatch.border}`
                                  : "none",
                              }}
                            />

                            {swatch.name}
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* FEATURED COLOUR CARD */}
                    <Link
                      to="/colors/ivory"
                      className="mega-featured-card"
                      onClick={closeAll}
                    >
                      <img
                        src="/images/cream-embroidered-dupatta-model.jfif"
                        alt="Ivory & Pastel Edit"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />

                      <div>
                        <b>Ivory & Pastel Florals</b>
                        <span>
                          Subtle daytime elegance →
                        </span>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>
      </header>
      )}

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
              {/* MOBILE FABRIC MENU */}
              <button
                type="button"
                className="mobile-accordion-trigger"
                onClick={() =>
                  setMobileSection(
                    mobileSection === "fabric" ? "" : "fabric"
                  )
                }
              >
                Shop by Fabric
                <ChevronDown size={16} />
              </button>

              {mobileSection === "fabric" && (
                <div className="mobile-accordion-list">
                  {headerCategoryItems.map((cat) => (
                    <Link
                      key={cat.slug || cat.name}
                      to={`/collections/${cat.slug}`}
                      onClick={closeAll}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* MOBILE OCCASION MENU */}
              <button
                type="button"
                className="mobile-accordion-trigger"
                onClick={() =>
                  setMobileSection(
                    mobileSection === "occasion" ? "" : "occasion"
                  )
                }
              >
                Shop by Occasion
                <ChevronDown size={16} />
              </button>

              {mobileSection === "occasion" && (
                <div className="mobile-accordion-list">
                  {occasionProducts.map((product) => (
                    <Link
                      key={
                        product._id ||
                        product.slug ||
                        product.name
                      }
                      to={getProductUrl(product)}
                      onClick={closeAll}
                    >
                      {product.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* MOBILE COLOR MENU */}
              <button
                type="button"
                className="mobile-accordion-trigger"
                onClick={() =>
                  setMobileSection(
                    mobileSection === "color" ? "" : "color"
                  )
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
                      to={`/colors/${slugify(c.name)}`}
                      onClick={closeAll}
                    >
                      <span
                        className="mega-color-dot"
                        style={{
                          background: c.hex,
                          border: c.border
                            ? `1px solid ${c.border}`
                            : "1px solid rgba(0, 0, 0, 0.12)",
                        }}
                      />

                      {c.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* MOBILE MAIN LINKS */}
              <Link
                to="/new-arrivals"
                className="mobile-nav-link"
                onClick={closeAll}
              >
                New Arrivals
              </Link>

              <Link
                to="/best-sellers"
                className="mobile-nav-link"
                onClick={closeAll}
              >
                Best Sellers
              </Link>

              <Link
                to="/collections"
                className="mobile-nav-link"
                onClick={closeAll}
              >
                All Dupattas
              </Link>

              <Link
                to="/wishlist"
                className="mobile-nav-link"
                onClick={closeAll}
              >
                Wishlist ({wishlist.length})
              </Link>

              <Link
                to="/account"
                className="mobile-nav-link"
                onClick={closeAll}
              >
                My Account
              </Link>

              <Link
                to="/about"
                className="mobile-nav-link"
                onClick={closeAll}
              >
                Our Heritage
              </Link>

              <Link
                to="/contact"
                className="mobile-nav-link"
                onClick={closeAll}
              >
                Contact & Store
              </Link>

              <a
                href={whatsappUrl}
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
