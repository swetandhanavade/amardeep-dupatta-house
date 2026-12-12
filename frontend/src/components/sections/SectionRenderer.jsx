import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck
} from "lucide-react";
import api, { imageUrl } from "../../api";
import ProductCard from "../ProductCard";
import {
  COLOR_PALETTE,
  FABRIC_SHOWCASE,
  getProductColors,
  getProductOccasions
} from "../../utils/productHelpers";
import {
  buildProductFilterUrl,
  normalizeProductFilterUrl
} from "../../utils/productUrls";
import { useSiteConfig } from "../../context/SiteConfigContext";
import "./SectionRenderer.css";

const normalize = (v) => String(v || "").trim().toLowerCase();

const getSwatchForeground = (hex) => {
  const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
  if (!match) return "#FFFFFF";
  const [red, green, blue] = match[1]
    .match(/.{2}/g)
    .map((channel) => parseInt(channel, 16));
  const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
  return brightness > 150 ? "#581118" : "#FFFFFF";
};

const safeImgError = (e, fallbackSrc) => {
  if (e.currentTarget.dataset.fallbackApplied) return;
  e.currentTarget.dataset.fallbackApplied = "1";
  e.currentTarget.src = fallbackSrc || "/images/red-embroidered-dupatta.jfif";
};

function renderHighlightedHeading(text = "", highlight = "") {
  if (!highlight || !text.includes(highlight)) return text;
  const idx = text.indexOf(highlight);
  return (
    <>
      {text.slice(0, idx)}
      <span>{highlight}</span>
      {text.slice(idx + highlight.length)}
    </>
  );
}

const TRUST_ICONS = {
  Award,
  Truck,
  RotateCcw,
  ShieldCheck
};

export default function SectionRenderer({
  section,
  activeProducts,
  loadingProducts
}) {
  const { businessInfo, categories } = useSiteConfig();

  if (!section || section.visible === false) return null;

  // Announcement bar, Header, and Footer are rendered by Header.jsx & Footer.jsx
  if (
    section.type === "announcement_bar" ||
    section.type === "header" ||
    section.type === "footer"
  ) {
    return null;
  }

  const sectionStyle = {};
  if (section.backgroundColor) {
    sectionStyle.backgroundColor = section.backgroundColor;
  }
  if (section.textColor) {
    sectionStyle.color = section.textColor;
  }

  const s = section.settings || {};

  switch (section.type) {
    case "hero_banner":
      return (
        <HeroBannerBlock
          settings={s}
          sectionStyle={sectionStyle}
        />
      );

    case "featured_categories":
      return (
        <FeaturedCategoriesBlock
          settings={s}
          sectionStyle={sectionStyle}
          categories={categories}
        />
      );

    case "featured_products":
      return (
        <FeaturedProductsBlock
          settings={s}
          sectionStyle={sectionStyle}
          activeProducts={activeProducts}
          loading={loadingProducts}
        />
      );

    case "new_arrivals":
      return (
        <NewArrivalsBlock
          settings={s}
          sectionStyle={sectionStyle}
          activeProducts={activeProducts}
          loading={loadingProducts}
        />
      );

    case "color_palette":
      return (
        <ColorPaletteBlock
          settings={s}
          sectionStyle={sectionStyle}
          activeProducts={activeProducts}
        />
      );

    case "promotional_banner":
      return (
        <section className="section-pad" style={sectionStyle}>
          <div className="container">
            <div className="split-banners-grid">
              {(s.cards || []).map((card, i) => (
                <article
                  key={i}
                  className={`split-banner-card ${
                    card.theme === "light" ? "light-theme" : ""
                  }`}
                >
                  <div className="split-banner-copy">
                    {card.eyebrow && (
                      <span className="eyebrow">{card.eyebrow}</span>
                    )}
                    <h3>{card.heading}</h3>
                    <p>{card.description}</p>
                    {card.ctaText && (
                      <Link
                        to={normalizeProductFilterUrl(card.ctaLink || "/products")}
                        className={`btn ${
                          card.theme === "light" ? "btn-dark" : "btn-gold"
                        }`}
                      >
                        {card.ctaText}
                      </Link>
                    )}
                  </div>
                  <div className="split-banner-media">
                    <img
                      src={imageUrl(card.image)}
                      alt={card.heading}
                      loading="lazy"
                      onError={(e) =>
                        safeImgError(e, "/images/red-embroidered-dupatta.jfif")
                      }
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );

    case "trust_strip":
      return (
        <section className="trust-strip" style={sectionStyle}>
          <div className="container trust-grid">
            {(s.items || []).map((item, i) => {
              const Icon = TRUST_ICONS[item.icon] || Award;
              return (
                <div className="trust-item" key={i}>
                  <div className="trust-icon-box">
                    <Icon size={22} />
                  </div>
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      );

    case "about_us":
      return (
        <section
          className="home-about-section section-pad"
          style={sectionStyle}
        >
          <div className="container home-about-grid">
            <div className="home-about-copy">
              {s.eyebrow && <span className="eyebrow">{s.eyebrow}</span>}
              <h2>{renderHighlightedHeading(s.heading, s.highlightWord)}</h2>
              <p>{s.description}</p>
              <div className="hero-cta-group">
                {s.ctaText && (
                  <Link
                    to={normalizeProductFilterUrl(s.ctaLink || "/about")}
                    className="btn btn-dark"
                  >
                    {s.ctaText}
                  </Link>
                )}
                {s.secondaryText && (
                  <Link
                    to={normalizeProductFilterUrl(s.secondaryLink || "/contact")}
                    className="btn btn-outline-light"
                  >
                    {s.secondaryText}
                  </Link>
                )}
              </div>
            </div>

            {s.image && (
              <div className="home-about-media">
                <img
                  src={imageUrl(s.image)}
                  alt={s.heading || "About Amardeep Dupatta House"}
                  loading="lazy"
                  onError={(e) =>
                    safeImgError(e, "/images/cream-embroidered-dupatta-model.jfif")
                  }
                />
              </div>
            )}
          </div>
        </section>
      );

    case "social_media":
      return (
        <section className="section-pad" style={sectionStyle}>
          <div className="container">
            <div className="section-heading">
              <div>
                {s.eyebrow && <span className="eyebrow">{s.eyebrow}</span>}
                <h2>
                  {renderHighlightedHeading(s.heading, s.highlightWord)}
                </h2>
              </div>
              {s.ctaText && (
                <Link
                  to={normalizeProductFilterUrl(s.ctaLink || "/products")}
                  className="text-link"
                >
                  {s.ctaText}
                </Link>
              )}
            </div>

            <div className="lookbook-grid">
              {(s.items || []).map((item, idx) => (
                <Link
                  key={`${item.title}-${idx}`}
                  to={normalizeProductFilterUrl(item.link || "/products")}
                  className="lookbook-card"
                >
                  <img
                    src={imageUrl(item.image)}
                    alt={item.title}
                    loading="lazy"
                    onError={(e) => safeImgError(e, item.fallback)}
                  />
                  <div className="lookbook-overlay">
                    <span>{item.tag}</span>
                    <b>{item.title}</b>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      );

    case "testimonials":
      return (
        <section className="section-pad" style={sectionStyle}>
          <div className="container">
            {s.heading && (
              <div className="section-heading">
                <div>
                  {s.eyebrow && <span className="eyebrow">{s.eyebrow}</span>}
                  <h2>
                    {renderHighlightedHeading(s.heading, s.highlightWord)}
                  </h2>
                </div>
              </div>
            )}

            <div className="reviews-grid" style={{ marginTop: s.heading ? 8 : 0 }}>
              {(s.items || []).map((rev, idx) => (
                <article key={`${rev.author}-${idx}`} className="review-card">
                  <div className="review-stars" aria-label="5 out of 5 stars">
                    {Array.from({ length: Number(rev.rating || 5) }).map(
                      (_, n) => (
                        <Star key={n} size={15} fill="currentColor" />
                      )
                    )}
                  </div>
                  <p className="review-quote">"{rev.quote}"</p>
                  <div className="review-author">
                    <b>{rev.author}</b>
                    <span>{rev.city}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );

    case "newsletter":
      return (
        <NewsletterBlock settings={s} sectionStyle={sectionStyle} />
      );

    case "store_locator":
      return (
        <section className="home-store-band section-pad" style={sectionStyle}>
          <div className="container home-store-grid">
            <div className="home-store-copy">
              {s.eyebrow && <span className="eyebrow">{s.eyebrow}</span>}
              <h2>{renderHighlightedHeading(s.heading, s.highlightWord)}</h2>
              <p>
                <MapPin size={17} />
                {businessInfo.address}
              </p>
              <p>
                <Phone size={17} />
                {businessInfo.phone} · WhatsApp Styling Assistance Available
              </p>
              <div className="hero-cta-group" style={{ marginTop: 22 }}>
                <a
                  className="btn btn-dark"
                  href={businessInfo.mapDirectionsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {s.ctaText || "Get Directions ↗"}
                </a>
                <Link
                  className="btn btn-outline-light"
                  to={normalizeProductFilterUrl(s.secondaryLink || "/contact")}
                >
                  {s.secondaryText || "Contact Store"}
                </Link>
              </div>
            </div>

            <div className="home-store-map">
              <iframe
                title={`${businessInfo.brandName} Map`}
                src={businessInfo.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      );

    default:
      return null;
  }
}

function HeroBannerBlock({ settings, sectionStyle }) {
  const slides =
    Array.isArray(settings.slides) && settings.slides.length > 0
      ? settings.slides
      : [];
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1 || settings.autoPlay === false) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, Number(settings.intervalMs) || 6500);
    return () => clearInterval(timer);
  }, [slides.length, settings.autoPlay, settings.intervalMs]);

  useEffect(() => {
    if (slideIndex >= slides.length && slides.length > 0) {
      setSlideIndex(0);
    }
  }, [slideIndex, slides.length]);

  if (slides.length === 0) return null;

  return (
    <section
      className="hero-slider"
      aria-label="Featured Collections"
      style={sectionStyle}
    >
      {slides.map((slide, idx) => (
        <div
          key={slide.id || idx}
          className={`hero-slide ${idx === slideIndex ? "active" : ""}`}
        >
          <img
            src={imageUrl(slide.image)}
            alt=""
            className="hero-ambient-bg"
            onError={(e) => safeImgError(e, slide.fallback)}
          />

          <div className="container hero-slide-grid">
            <div className="hero-slide-content">
              <h1>
                {renderHighlightedHeading(slide.title, slide.highlightWord)}
              </h1>
              <p>{slide.subtitle}</p>
              <div className="hero-cta-group">
                {slide.ctaText && (
                  <Link
                    to={normalizeProductFilterUrl(slide.ctaLink || "/products")}
                    className="btn btn-gold"
                  >
                    {slide.ctaText}
                  </Link>
                )}
                {slide.secondaryText && (
                  <Link
                    to={normalizeProductFilterUrl(slide.secondaryLink || "/products")}
                    className="btn btn-outline"
                  >
                    {slide.secondaryText}
                  </Link>
                )}
              </div>
            </div>

            <div className="hero-visual-wrap">
              <div className="hero-arch-frame">
                <div className="hero-arch-img-box">
                  <img
                    src={imageUrl(slide.image)}
                    alt={slide.eyebrow || slide.title}
                    onError={(e) => safeImgError(e, slide.fallback)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {slides.length > 1 && (
        <>
          <button
            type="button"
            className="hero-arrow prev"
            onClick={() =>
              setSlideIndex(
                (prev) => (prev - 1 + slides.length) % slides.length
              )
            }
            aria-label="Previous slide"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            className="hero-arrow next"
            onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
            aria-label="Next slide"
          >
            <ChevronRight size={20} />
          </button>

          <div className="hero-dots">
            {slides.map((slide, idx) => (
              <button
                key={slide.id || idx}
                type="button"
                className={`hero-dot ${idx === slideIndex ? "active" : ""}`}
                onClick={() => setSlideIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function FeaturedCategoriesBlock({ settings, sectionStyle, categories }) {
  const items =
    settings.useDatabaseCategories !== false && categories.length > 0
      ? categories.slice(0, 6).map((c) => ({
          name: c.name,
          tagline: c.tagline || c.description?.slice(0, 28) || "Explore Edit",
          query: `/collections/${c.slug}`,
          image: c.image || "/images/red-embroidered-dupatta.jfif",
          fallback: "/images/red-embroidered-dupatta.jfif"
        }))
      : settings.items?.length > 0
      ? settings.items
      : FABRIC_SHOWCASE;

  return (
    <section className="fabric-strip-section" style={sectionStyle}>
      <div className="container">
        <div className="section-heading">
          <div>
            {settings.eyebrow && (
              <span className="eyebrow">{settings.eyebrow}</span>
            )}
            <h2>
              {renderHighlightedHeading(
                settings.heading,
                settings.highlightWord
              )}
            </h2>
          </div>
          {settings.viewAllText && (
            <Link to={settings.viewAllLink || "/products"} className="text-link">
              {settings.viewAllText}
            </Link>
          )}
        </div>

        <div className="fabric-grid">
          {items.map((item) => (
            <Link
              key={item.name}
              to={normalizeProductFilterUrl(item.query)}
              className="fabric-card"
            >
              <div className="fabric-thumb-ring">
                <img
                  src={imageUrl(item.image)}
                  alt={item.name}
                  loading="lazy"
                  onError={(e) => safeImgError(e, item.fallback)}
                />
              </div>
              <h3>{item.name}</h3>
              <span>{item.tagline}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedProductsBlock({
  settings,
  sectionStyle,
  activeProducts,
  loading
}) {
  const [curatedTab, setCuratedTab] = useState(
    settings.defaultTab || "bestsellers"
  );
  const tabLabels = settings.tabLabels || {};
  const limit = Number(settings.limit) || 4;

  useEffect(() => {
    setCuratedTab(settings.defaultTab || "bestsellers");
  }, [settings.defaultTab]);

  const curatedProducts = useMemo(() => {
    if (curatedTab === "bestsellers") {
      const list = activeProducts.filter(
        (p) => normalize(p.collection) === "best sellers"
      );
      return (list.length > 0 ? list : activeProducts).slice(0, limit);
    }
    if (curatedTab === "new") {
      const list = activeProducts.filter(
        (p) => normalize(p.collection) === "new arrivals"
      );
      return (list.length > 0 ? list : activeProducts).slice(0, limit);
    }
    if (curatedTab === "bridal") {
      const list = activeProducts.filter((p) =>
        getProductOccasions(p).includes("Bridal")
      );
      return (list.length > 0 ? list : activeProducts).slice(0, limit);
    }
    return activeProducts.slice(0, limit);
  }, [activeProducts, curatedTab, limit]);

  return (
    <section className="section-pad" style={sectionStyle}>
      <div className="container">
        <div className="section-heading">
          <div>
            {settings.eyebrow && (
              <span className="eyebrow">{settings.eyebrow}</span>
            )}
            <h2>
              {renderHighlightedHeading(
                settings.heading,
                settings.highlightWord
              )}
            </h2>
          </div>

          {settings.showTabs !== false && (
            <div className="curated-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={curatedTab === "bestsellers"}
                className={`curated-tab ${
                  curatedTab === "bestsellers" ? "active" : ""
                }`}
                onClick={() => setCuratedTab("bestsellers")}
              >
                {tabLabels.bestsellers || "Best Sellers"}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={curatedTab === "new"}
                className={`curated-tab ${curatedTab === "new" ? "active" : ""}`}
                onClick={() => setCuratedTab("new")}
              >
                {tabLabels.new || "New Arrivals"}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={curatedTab === "bridal"}
                className={`curated-tab ${
                  curatedTab === "bridal" ? "active" : ""
                }`}
                onClick={() => setCuratedTab("bridal")}
              >
                {tabLabels.bridal || "Bridal Edit"}
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <p className="notice">Curating our finest drapes...</p>
        ) : (
          <div
            className="home-product-grid"
            data-count={curatedProducts.length}
          >
            {curatedProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function NewArrivalsBlock({ settings, sectionStyle, activeProducts, loading }) {
  const limit = Number(settings.limit) || 4;
  const items = useMemo(() => {
    const list = activeProducts.filter(
      (p) => normalize(p.collection) === "new arrivals"
    );
    return (list.length > 0 ? list : activeProducts).slice(0, limit);
  }, [activeProducts, limit]);

  return (
    <section className="section-pad" style={sectionStyle}>
      <div className="container">
        <div className="section-heading">
          <div>
            {settings.eyebrow && (
              <span className="eyebrow">{settings.eyebrow}</span>
            )}
            <h2>
              {renderHighlightedHeading(
                settings.heading,
                settings.highlightWord
              )}
            </h2>
            {settings.description && <p>{settings.description}</p>}
          </div>
          {settings.ctaText && (
            <Link
              to={normalizeProductFilterUrl(settings.ctaLink || "/new-arrivals")}
              className="text-link"
            >
              {settings.ctaText}
            </Link>
          )}
        </div>

        {loading ? (
          <p className="notice">Loading new arrivals...</p>
        ) : (
          <div className="home-product-grid" data-count={items.length}>
            {items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ColorPaletteBlock({ settings, sectionStyle, activeProducts }) {
  const colors = Array.isArray(settings.colors) ? settings.colors : COLOR_PALETTE;
  const [activeColor, setActiveColor] = useState(
    settings.defaultColor || colors[0]?.name || ""
  );
  const limit = Number(settings.limit) || 4;
  useEffect(() => {
    if (!colors.some((swatch) => swatch.name === activeColor)) {
      setActiveColor(colors[0]?.name || "");
    }
  }, [activeColor, colors]);

  const colorFilteredProducts = useMemo(() => {
    return activeProducts
      .filter((product) => getProductColors(product, colors).includes(activeColor))
      .slice(0, limit);
  }, [activeProducts, activeColor, colors, limit]);

  return (
    <section className="color-swatch-section section-pad" style={sectionStyle}>
      <div className="container">
        <div className="swatch-header-center">
          {settings.eyebrow && (
            <span className="eyebrow">{settings.eyebrow}</span>
          )}
          <h2>
            {renderHighlightedHeading(settings.heading, settings.highlightWord)}
          </h2>
          {settings.description && <p>{settings.description}</p>}
        </div>

        <div className="color-swatch-row">
          {colors.map((swatch) => {
            const isSelected = activeColor === swatch.name;
            return (
              <button
                type="button"
                key={swatch.name}
                className={`swatch-btn ${isSelected ? "active" : ""}`}
                onClick={() => setActiveColor(swatch.name)}
              >
                <span
                  className="swatch-circle"
                  style={{
                    background: swatch.hex,
                    border: swatch.border
                      ? `1px solid ${swatch.border}`
                      : "none",
                    color: getSwatchForeground(swatch.hex)
                  }}
                >
                  {isSelected && <Check size={20} strokeWidth={2.5} />}
                </span>
                <span className="swatch-label">{swatch.name}</span>
              </button>
            );
          })}
        </div>

        {colorFilteredProducts.length > 0 ? (
          <div
            className="home-product-grid"
            data-count={colorFilteredProducts.length}
          >
            {colorFilteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>
              No pieces currently tagged in {activeColor}. Explore all shades in
              our full catalog.
            </p>
          </div>
        )}

        <div className="swatch-cta-wrap">
          <Link
            to={buildProductFilterUrl({ colors: [activeColor] })}
            className="btn btn-outline-light"
          >
            Explore All {activeColor} Dupattas →
          </Link>
        </div>
      </div>
    </section>
  );
}

function NewsletterBlock({ settings, sectionStyle }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setStatus({ type: "", text: "" });
    try {
      const res = await api.post("/newsletter/subscribe", { email });
      setStatus({
        type: "success",
        text: res.data?.message || "Subscribed successfully!"
      });
      setEmail("");
    } catch (err) {
      setStatus({
        type: "error",
        text: err.response?.data?.message || "Unable to subscribe right now."
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      className="home-newsletter-section section-pad"
      style={sectionStyle}
    >
      <div className="container">
        <div className="home-newsletter-box">
          {settings.eyebrow && (
            <span className="eyebrow">{settings.eyebrow}</span>
          )}
          <h2>
            {renderHighlightedHeading(settings.heading, settings.highlightWord)}
          </h2>
          {settings.description && <p>{settings.description}</p>}

          <form className="home-newsletter-form" onSubmit={handleSubmit}>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={settings.placeholder || "Enter your email address"}
            />
            <button type="submit" className="btn btn-dark" disabled={busy}>
              {busy ? "Subscribing..." : settings.buttonText || "Subscribe"}
            </button>
          </form>

          {status.text && (
            <div
              className="home-newsletter-msg"
              style={{
                color: status.type === "error" ? "#b42318" : "#065f46"
              }}
              role="status"
            >
              {status.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
