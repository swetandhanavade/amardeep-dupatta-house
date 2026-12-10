import "./Home.css";
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Award,
  Truck,
  RotateCcw,
  ShieldCheck,
  Star,
  MapPin,
  Phone,
  Check
} from "lucide-react";

import api from "../api";
import ProductCard from "../components/ProductCard";
import {
  COLOR_PALETTE,
  FABRIC_SHOWCASE,
  FALLBACK_PRODUCTS,
  getProductColors,
  getProductOccasions
} from "../utils/productHelpers";

const HERO_SLIDES = [
  {
    id: "bridal",
    eyebrow: "The Royal Bridal Edit 2026",
    title: (
      <>
        Draped in <i>Tradition,</i> Woven for Your Grandest Day
      </>
    ),
    subtitle:
      "Heirloom red and antique gold Zari, Gota Patti, and hand-embroidered bridal dupattas crafted for timeless wedding memories.",
    ctaText: "Shop Bridal Collection",
    ctaLink: "/products?occasion=Bridal",
    secondaryText: "Explore All Dupattas",
    secondaryLink: "/products",
    image:
      "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796289166/amardeep-dupatta-house/products/j7ldvuymlly2emvbem8s.jpg",
    fallback: "/images/red-embroidered-dupatta.jfif"
  },
  {
    id: "festive",
    eyebrow: "Authentic Artisanal Craft",
    title: (
      <>
        Timeless <i>Bandhani</i> &amp; Festive Silk Drapes
      </>
    ),
    subtitle:
      "Celebrate sangeet, mehendi, and festive gatherings with vibrant Gujarati Bandhani and lustrous Banarasi weaves.",
    ctaText: "Shop Festive Edit",
    ctaLink: "/products?category=Bandhani",
    secondaryText: "View Best Sellers",
    secondaryLink: "/products?collection=Best%20Sellers",
    image:
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85",
    fallback: "/images/bandhani-dupatta-model.jfif"
  },
  {
    id: "organza",
    eyebrow: "New Arrivals · Ivory & Pastels",
    title: (
      <>
        Featherlight <i>Organza</i> &amp; Floral Elegance
      </>
    ),
    subtitle:
      "Delicate floral resham and Chanderi drapes tailored for effortless grace from daytime pujas to evening soirées.",
    ctaText: "Shop New Arrivals",
    ctaLink: "/products?collection=New%20Arrivals",
    secondaryText: "Shop Ivory Edit",
    secondaryLink: "/products?color=Ivory",
    image:
      "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796288251/amardeep-dupatta-house/products/hfggokehybucbpjoeipy.jpg",
    fallback: "/images/cream-embroidered-dupatta-model.jfif"
  }
];

const LOOKBOOK_ITEMS = [
  {
    title: "Royal Sindoori Bridal Drape",
    tag: "Bridal Edit",
    image:
      "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796289063/amardeep-dupatta-house/products/lntphwj8atrshk1gxyj3.jpg",
    fallback: "/images/red-net-dupatta.jfif",
    link: "/products?category=Bridal%20Dupatta"
  },
  {
    title: "Bandhani Festive Heritage",
    tag: "Gujarati Craft",
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85",
    fallback: "/images/bandhani-dupatta-model.jfif",
    link: "/products?category=Bandhani"
  },
  {
    title: "Ivory Resham Grace",
    tag: "Daytime Floral",
    image:
      "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796288590/amardeep-dupatta-house/products/olfivd7abdzzy18aldil.jpg",
    fallback: "/images/cream-embroidered-dupatta-model.jfif",
    link: "/products?color=Ivory"
  },
  {
    title: "Rani Phulkari Statement",
    tag: "Party Wear",
    image:
      "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796288626/amardeep-dupatta-house/products/gi7yp1phfjklekfqfynx.jpg",
    fallback: "/images/magenta-embroidered-dupatta.jfif",
    link: "/products?category=Party%20Wear"
  }
];

const REVIEWS = [
  {
    quote:
      "Ordered a red bridal zari dupatta for my sister's wedding in Jaipur. The border detailing and 2.5m fall looked truly royal, and delivery arrived in 3 days!",
    author: "Ananya Sharma",
    city: "Jaipur, Rajasthan"
  },
  {
    quote:
      "The Bandhani silk dupatta has such rich colourfast dye and soft drape. Amardeep Dupatta House is my go-to boutique for festive gifting.",
    author: "Meera Patel",
    city: "Ahmedabad, Gujarat"
  },
  {
    quote:
      "Bought three ivory floral and Chanderi dupattas for summer ceremonies. Authentic handloom feel and seamless Cash on Delivery experience.",
    author: "Ritu Malhotra",
    city: "New Delhi"
  }
];

const normalize = (v) => String(v || "").trim().toLowerCase();

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [curatedTab, setCuratedTab] = useState("bestsellers");
  const [activeColor, setActiveColor] = useState("Red");

  useEffect(() => {
    let active = true;
    api
      .get("/products")
      .then((res) => {
        if (!active) return;
        const fetched = res.data?.products || [];
        setProducts(fetched.length > 0 ? fetched : FALLBACK_PRODUCTS);
      })
      .catch(() => {
        if (active) setProducts(FALLBACK_PRODUCTS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive !== false),
    [products]
  );

  const curatedProducts = useMemo(() => {
    if (curatedTab === "bestsellers") {
      const list = activeProducts.filter(
        (p) => normalize(p.collection) === "best sellers"
      );
      return (list.length > 0 ? list : activeProducts).slice(0, 4);
    }
    if (curatedTab === "new") {
      const list = activeProducts.filter(
        (p) => normalize(p.collection) === "new arrivals"
      );
      return (list.length > 0 ? list : activeProducts).slice(0, 4);
    }
    if (curatedTab === "bridal") {
      const list = activeProducts.filter((p) =>
        getProductOccasions(p).includes("Bridal")
      );
      return (list.length > 0 ? list : activeProducts).slice(0, 4);
    }
    return activeProducts.slice(0, 4);
  }, [activeProducts, curatedTab]);

  const colorFilteredProducts = useMemo(() => {
    return activeProducts
      .filter((p) => getProductColors(p).includes(activeColor))
      .slice(0, 4);
  }, [activeProducts, activeColor]);

  const safeImgError = (e, fallbackSrc) => {
    if (e.currentTarget.dataset.fallbackApplied) return;
    e.currentTarget.dataset.fallbackApplied = "1";
    e.currentTarget.src = fallbackSrc;
  };

  return (
    <main>
      {/* 1. HERO PROMOTIONAL SLIDER */}
      <section className="hero-slider" aria-label="Featured Collections">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`hero-slide ${idx === slideIndex ? "active" : ""}`}
          >
            <img
              src={slide.image}
              alt=""
              className="hero-ambient-bg"
              onError={(e) => safeImgError(e, slide.fallback)}
            />

            <div className="container hero-slide-grid">
              <div className="hero-slide-content">
                <span className="hero-pill">✦ {slide.eyebrow}</span>
                <h1>{slide.title}</h1>
                <p>{slide.subtitle}</p>
                <div className="hero-cta-group">
                  <Link to={slide.ctaLink} className="btn btn-gold">
                    {slide.ctaText}
                  </Link>
                  <Link to={slide.secondaryLink} className="btn btn-outline">
                    {slide.secondaryText}
                  </Link>
                </div>
              </div>

              <div className="hero-visual-wrap">
                <div className="hero-arch-frame">
                  <div className="hero-arch-img-box">
                    <img
                      src={slide.image}
                      alt={slide.eyebrow}
                      onError={(e) => safeImgError(e, slide.fallback)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          className="hero-arrow prev"
          onClick={() =>
            setSlideIndex(
              (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
            )
          }
          aria-label="Previous slide"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          className="hero-arrow next"
          onClick={() =>
            setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)
          }
          aria-label="Next slide"
        >
          <ChevronRight size={20} />
        </button>

        <div className="hero-dots">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              className={`hero-dot ${idx === slideIndex ? "active" : ""}`}
              onClick={() => setSlideIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* 2. SHOP BY FABRIC / CATEGORY GRID */}
      <section className="fabric-strip-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">SHOP BY FABRIC &amp; WEAVE</span>
              <h2>
                Signature Indian <i>Weaves</i>
              </h2>
            </div>
            <Link to="/products" className="text-link">
              View All Fabrics →
            </Link>
          </div>

          <div className="fabric-grid">
            {FABRIC_SHOWCASE.map((item) => (
              <Link key={item.name} to={item.query} className="fabric-card">
                <div className="fabric-thumb-ring">
                  <img
                    src={item.image}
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

      {/* 3. CURATED COLLECTIONS / BESTSELLERS */}
      <section className="section-pad container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CURATED FOR EVERY CELEBRATION</span>
            <h2>
              Most-Loved <i>Collections</i>
            </h2>
          </div>

          <div className="curated-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={curatedTab === "bestsellers"}
              className={`curated-tab ${curatedTab === "bestsellers" ? "active" : ""}`}
              onClick={() => setCuratedTab("bestsellers")}
            >
              Best Sellers
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={curatedTab === "new"}
              className={`curated-tab ${curatedTab === "new" ? "active" : ""}`}
              onClick={() => setCuratedTab("new")}
            >
              New Arrivals
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={curatedTab === "bridal"}
              className={`curated-tab ${curatedTab === "bridal" ? "active" : ""}`}
              onClick={() => setCuratedTab("bridal")}
            >
              Bridal Edit
            </button>
          </div>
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
      </section>

      {/* 4. SHOP BY COLOR SWATCHES */}
      <section className="color-swatch-section section-pad">
        <div className="container">
          <div className="swatch-header-center">
            <span className="eyebrow">INTERACTIVE PALETTE</span>
            <h2>
              Shop by <i>Colour</i>
            </h2>
            <p>
              Tap a shade below to preview matching dupattas from our collection.
            </p>
          </div>

          <div className="color-swatch-row">
            {COLOR_PALETTE.map((swatch) => {
              const isSelected = activeColor === swatch.name;
              const isLight = swatch.name === "Ivory" || swatch.name === "Gold";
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
                      color: isLight ? "#7A1C24" : "#FFFFFF"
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
                No pieces currently tagged in {activeColor}. Explore all shades
                in our full catalog.
              </p>
            </div>
          )}

          <div className="swatch-cta-wrap">
            <Link
              to={`/products?color=${encodeURIComponent(activeColor)}`}
              className="btn btn-outline-light"
            >
              Explore All {activeColor} Dupattas →
            </Link>
          </div>
        </div>
      </section>

      {/* 5. PROMOTIONAL SPLIT BANNERS */}
      <section className="section-pad container">
        <div className="split-banners-grid">
          <article className="split-banner-card">
            <div className="split-banner-copy">
              <span className="eyebrow">WEDDING TROUSSEAU</span>
              <h3>Bridal Red &amp; Gold Edit</h3>
              <p>
                Auspicious crimson and antique zari drapes crafted to pair
                effortlessly with bridal lehengas.
              </p>
              <Link to="/products?occasion=Bridal" className="btn btn-gold">
                Shop Bridal Edit
              </Link>
            </div>
            <div className="split-banner-media">
              <img
                src="/images/red-net-dupatta.jfif"
                alt="Bridal Red and Gold Edit"
                loading="lazy"
              />
            </div>
          </article>

          <article className="split-banner-card light-theme">
            <div className="split-banner-copy">
              <span className="eyebrow">EFFORTLESS GRACE</span>
              <h3>Everyday Comfort Cottons</h3>
              <p>
                Breathable Chanderi, cotton, and subtle floral embroidery
                designed for all-day Indian elegance.
              </p>
              <Link to="/products?fabric=Cotton" className="btn btn-dark">
                Shop Daily Wear
              </Link>
            </div>
            <div className="split-banner-media">
              <img
                src="https://images.unsplash.com/photo-1603217192097-13c306522271?auto=format&fit=crop&w=900&q=85"
                alt="Everyday Comfort Cottons"
                loading="lazy"
                onError={(e) => safeImgError(e, "/images/white-floral-dupatta.jfif")}
              />
            </div>
          </article>
        </div>
      </section>

      {/* 6. TRUST & HERITAGE STRIP */}
      <section className="trust-strip">
        <div className="container trust-grid">
          <div className="trust-item">
            <div className="trust-icon-box">
              <Award size={22} />
            </div>
            <div>
              <h4>100% Authentic Handloom</h4>
              <p>Curated directly from master weavers &amp; heritage karigars.</p>
            </div>
          </div>

          <div className="trust-item">
            <div className="trust-icon-box">
              <Truck size={22} />
            </div>
            <div>
              <h4>Pan-India Delivery</h4>
              <p>Free shipping on orders above ₹999 with Cash on Delivery.</p>
            </div>
          </div>

          <div className="trust-item">
            <div className="trust-icon-box">
              <RotateCcw size={22} />
            </div>
            <div>
              <h4>Easy Returns</h4>
              <p>Hassle-free 7-day return &amp; exchange assurance.</p>
            </div>
          </div>

          <div className="trust-item">
            <div className="trust-icon-box">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h4>Decades of Trust</h4>
              <p>Serving Indian families from Kashi Market, Surat since generations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INSTAGRAM LOOKBOOK & CUSTOMER REVIEWS */}
      <section className="section-pad container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">@AMARDEEPDUPATTAHOUSE · LOOKBOOK</span>
            <h2>
              Styled by <i>Our Community</i>
            </h2>
          </div>
          <Link to="/products" className="text-link">
            Shop Styled Looks →
          </Link>
        </div>

        <div className="lookbook-grid">
          {LOOKBOOK_ITEMS.map((item) => (
            <Link key={item.title} to={item.link} className="lookbook-card">
              <img
                src={item.image}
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

        <div className="reviews-grid">
          {REVIEWS.map((rev) => (
            <article key={rev.author} className="review-card">
              <div className="review-stars" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={15} fill="currentColor" />
                ))}
              </div>
              <p className="review-quote">"{rev.quote}"</p>
              <div className="review-author">
                <b>{rev.author}</b>
                <span>{rev.city}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 8. FLAGSHIP STORE VISIT BAND */}
      <section className="home-store-band section-pad">
        <div className="container home-store-grid">
          <div className="home-store-copy">
            <span className="eyebrow">VISIT OUR FLAGSHIP BOUTIQUE</span>
            <h2>
              Amardeep Dupatta House, <i>Surat</i>
            </h2>
            <p>
              <MapPin size={17} />
              Kashi Market, Ring Road, Surat, Gujarat, India
            </p>
            <p>
              <Phone size={17} />
              +91 86963 86967 · WhatsApp Styling Assistance Available
            </p>
            <div className="hero-cta-group" style={{ marginTop: 22 }}>
              <a
                className="btn btn-dark"
                href="https://www.google.com/maps/search/?api=1&query=Kashi+Market+Ring+Road+Surat+Gujarat+India"
                target="_blank"
                rel="noreferrer"
              >
                Get Directions ↗
              </a>
              <Link className="btn btn-outline-light" to="/contact">
                Contact Store
              </Link>
            </div>
          </div>

          <div className="home-store-map">
            <iframe
              title="Amardeep Dupatta House Surat Map"
              src="https://www.google.com/maps?q=Kashi%20Market%2C%20Ring%20Road%2C%20Surat%2C%20Gujarat%2C%20India&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
