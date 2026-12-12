import "./ProductDetails.css";
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronDown,
  ZoomIn,
  CheckCircle2,
  AlertCircle,
  Star,
  Zap,
  X
} from "lucide-react";

import ProductCard from "../components/ProductCard";
import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import {
  FALLBACK_PRODUCTS,
  formatINR,
  getDefaultVariationSelection,
  getPincodeEstimate,
  getProductColors,
  getProductCrafts,
  getProductDiscount,
  getProductFabrics,
  getProductGallery,
  getProductOccasions,
  resolveVariationSelection
} from "../utils/productHelpers";
import { buildProductFilterUrl } from "../utils/productUrls";

export default function ProductDetails() {
  const { slug, id } = useParams();
  const productIdentifier = slug || id;
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [activeImage, setActiveImage] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Image hover zoom + modal zoom
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [zoomModalOpen, setZoomModalOpen] = useState(false);
  const [brokenUrls, setBrokenUrls] = useState([]);

  // Pincode checker
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState(null);

  // Accordions
  const [openAccordion, setOpenAccordion] = useState("description");

  const { addToCart, wishlist, toggleWishlist, user } = useStore();

  const {
    variations,
    colors,
    sizes,
    effectiveVariation: selectedVariation,
    price: resolvedPrice,
    compareAtPrice: resolvedComparePrice,
    stock: resolvedStock,
    image: resolvedImage,
    sku: resolvedSku,
    variationId: resolvedVariationId
  } = resolveVariationSelection(product, selectedColor, selectedSize);

  useEffect(() => {
    if (!productIdentifier) {
      setError("Product not found.");
      return;
    }

    let cancelled = false;

    const loadProduct = async () => {
      setProduct(null);
      setError("");
      setRelated([]);
      setSelectedColor("");
      setSelectedSize("");
      setQuantity(1);
      setPincodeResult(null);
      setBrokenUrls([]);

      try {
        const response = await api.get(
          `/products/slug/${encodeURIComponent(productIdentifier)}`
        );

        if (cancelled) return;

        const currentProduct = response.data.product;

        if (!currentProduct) {
          setError("This product could not be found.");
          return;
        }

        setProduct(currentProduct);

        if (
          currentProduct.slug &&
          productIdentifier !== currentProduct.slug
        ) {
          navigate(
            `/product/${encodeURIComponent(currentProduct.slug)}`,
            { replace: true }
          );
        }

        const defaults = getDefaultVariationSelection(currentProduct);
        setSelectedColor(defaults.color);
        setSelectedSize(defaults.size);
        const initialResolved = resolveVariationSelection(
          currentProduct,
          defaults.color,
          defaults.size
        );
        setActiveImage(initialResolved.image || currentProduct.image);

        try {
          const listResponse = await api.get("/products", {
            params: { category: currentProduct.category }
          });

          if (cancelled) return;

          setRelated(
            (listResponse.data.products || [])
              .filter((item) => item._id !== currentProduct._id)
              .slice(0, 4)
          );
        } catch {
          if (!cancelled) setRelated([]);
        }
      } catch (err) {
        // Fallback for demo slugs if API is offline
        const demoMatch = FALLBACK_PRODUCTS.find(
          (p) => p.slug === productIdentifier || p._id === productIdentifier
        );
        if (demoMatch && !cancelled) {
          setProduct(demoMatch);
          setActiveImage(demoMatch.image);
          setRelated(
            FALLBACK_PRODUCTS.filter((p) => p._id !== demoMatch._id).slice(0, 4)
          );
          return;
        }

        if (!cancelled) {
          setError(
            err.response?.data?.message || "This product could not be found."
          );
        }
      }
    };

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [productIdentifier, navigate]);

  useEffect(() => {
    if (resolvedImage) {
      setActiveImage(resolvedImage);
    }
  }, [resolvedImage]);

  if (!product && !error) {
    return <div className="notice">Loading product details...</div>;
  }

  if (error) {
    return (
      <div className="empty-state container">
        <h2>{error}</h2>
        <Link to="/products" className="btn btn-dark">
          Browse Collections
        </Link>
      </div>
    );
  }

  if (!product) return null;

  const displayPrice = resolvedPrice;
  const displayComparePrice = resolvedComparePrice;
  const displayStock = resolvedStock;

  const markBroken = (url) => {
    setBrokenUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  const displayImage = resolvedImage || product.image;
  const gallery = getProductGallery(product, selectedVariation).filter(
    (img) => !brokenUrls.includes(img)
  );
  const currentMainImage =
    activeImage && !brokenUrls.includes(activeImage)
      ? activeImage
      : gallery[0] || displayImage;

  const discount = getProductDiscount(displayPrice, displayComparePrice);
  const sku = resolvedSku;
  const fabrics = getProductFabrics(product);
  const crafts = getProductCrafts(product);
  const occasions = getProductOccasions(product);
  const inferredColors = getProductColors(product);

  const handleSelectColor = (color) => {
    setSelectedColor(color);
    setQuantity(1);
  };

  const handleSelectSize = (size) => {
    setSelectedSize(size);
    setQuantity(1);
  };

  const buildCartPayload = () => ({
    ...product,
    price: displayPrice,
    compareAtPrice: displayComparePrice,
    stock: displayStock,
    image: displayImage,
    color: selectedColor || selectedVariation?.color || "",
    size: selectedSize || selectedVariation?.size || "",
    sku,
    variationId: resolvedVariationId || null,
    selectedVariation: selectedVariation
      ? {
          _id: selectedVariation._id,
          color: selectedColor || selectedVariation.color,
          size: selectedSize || selectedVariation.size,
          price: displayPrice,
          compareAtPrice: displayComparePrice,
          stock: displayStock,
          sku: selectedVariation.sku,
          image: displayImage
        }
      : null
  });

  const handleAddToCart = () => {
    if (variations.length > 0 && !selectedVariation) return;
    addToCart(buildCartPayload(), quantity, { openDrawer: true });
  };

  const handleBuyNow = () => {
    if (variations.length > 0 && !selectedVariation) return;
    const added = addToCart(buildCartPayload(), quantity, { openDrawer: false });
    if (!added) return;

    const token = localStorage.getItem("amardeep_token");
    if (!token || !user) {
      navigate("/account", { state: { from: "/checkout" } });
      return;
    }
    navigate("/checkout");
  };

  const handlePincodeSubmit = (e) => {
    e.preventDefault();
    setPincodeResult(getPincodeEstimate(pincode));
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  };

  const isWishlisted = wishlist.some((item) => item._id === product._id);

  return (
    <>
      <main className="container pdp-page">
        {/* BREADCRUMB */}
        <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/products">Collections</Link>
          <span>/</span>
          <Link to={buildProductFilterUrl({ category: product.category })}>
            {product.category}
          </Link>
          <span>/</span>
          <span>{product.name}</span>
        </nav>

        <div className="pdp-grid">
          {/* LEFT: STICKY IMAGE GALLERY WITH ZOOM */}
          <div className="pdp-gallery-sticky">
            {gallery.length > 1 && (
              <div className="pdp-thumb-col">
                {gallery.map((img, i) => (
                  <button
                    type="button"
                    key={img}
                    className={`pdp-thumb-btn ${
                      currentMainImage === img ? "active" : ""
                    }`}
                    onClick={() => setActiveImage(img)}
                    aria-label={`View angle ${i + 1}`}
                  >
                    <img
                      src={imageUrl(img)}
                      alt={`${product.name} angle ${i + 1}`}
                      onError={() => markBroken(img)}
                    />
                  </button>
                ))}
              </div>
            )}

            <div
              className={`pdp-main-stage ${isZoomed ? "zoomed" : ""}`}
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMove}
              onClick={() => setZoomModalOpen(true)}
              style={
                gallery.length <= 1 ? { gridColumn: "1 / -1" } : undefined
              }
            >
              <img
                src={imageUrl(currentMainImage)}
                alt={product.name}
                style={{ transformOrigin: zoomOrigin }}
                onError={() => markBroken(currentMainImage)}
              />
              <span className="pdp-zoom-hint">
                <ZoomIn size={13} />
                <span className="zoom-pointer-text">Hover or click to zoom</span>
                <span className="zoom-touch-text">Tap to zoom</span>
              </span>
            </div>
          </div>

          {/* RIGHT: PRODUCT DETAILS */}
          <div className="pdp-info">
            <div className="pdp-top-meta">
              <span className="eyebrow">
                {product.category} · {product.collection || "Heritage Edit"}
              </span>
              <span className="pdp-sku">SKU: {sku}</span>
            </div>

            <h1 className="pdp-title">{product.name}</h1>

            <div className="pdp-rating-row">
              {Number(product.reviewsCount || 0) > 0 ? (
                <>
                  <div className="pdp-stars">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={14} fill="currentColor" />
                    ))}
                  </div>
                  <span>
                    {Number(product.rating).toFixed(1)} ({product.reviewsCount} reviews) · Authentic Handloom Craft
                  </span>
                </>
              ) : (
                <span>✦ Authentic Amardeep Handloom Craft</span>
              )}
            </div>

            {/* PRICING */}
            <div className="pdp-price-block">
              <div className="pdp-price-line">
                <span className="pdp-price-now">{formatINR(displayPrice)}</span>
                {displayComparePrice > displayPrice && (
                  <span className="pdp-price-mrp">
                    {formatINR(displayComparePrice)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="pdp-discount-badge">{discount}% OFF</span>
                )}
              </div>
              <div className="pdp-tax-note">
                Inclusive of all taxes · Free shipping on orders above ₹999
              </div>
            </div>

            {/* COLOUR & SIZE VARIATIONS */}
            {variations.length > 0 ? (
              <>
                {colors.length > 0 && (
                  <div className="pdp-variant-group">
                    <div className="pdp-variant-label">
                      Colour: <span>{selectedColor || selectedVariation?.color}</span>
                    </div>
                    <div className="pdp-variant-pills">
                      {colors.map((c) => (
                        <button
                          type="button"
                          key={c}
                          className={`pdp-variant-pill ${
                            selectedColor === c ? "active" : ""
                          }`}
                          onClick={() => handleSelectColor(c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {sizes.length > 0 && (
                  <div className="pdp-variant-group">
                    <div className="pdp-variant-label">
                      Size / Length: <span>{selectedSize || selectedVariation?.size}</span>
                    </div>
                    <div className="pdp-variant-pills">
                      {sizes.map((s) => (
                        <button
                          type="button"
                          key={s}
                          className={`pdp-variant-pill ${
                            selectedSize === s ? "active" : ""
                          }`}
                          onClick={() => handleSelectSize(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="pdp-variant-group">
                <div className="pdp-variant-label">
                  Colour: <span>{inferredColors.join(", ")}</span> · Length:{" "}
                  <span>2.5 meters (Standard Free Size)</span>
                </div>
              </div>
            )}

            {/* STOCK */}
            <div className={`pdp-stock-line ${displayStock < 1 ? "out" : ""}`}>
              {displayStock > 0
                ? `In Stock — ${displayStock} piece${displayStock > 1 ? "s" : ""} ready to dispatch`
                : "Currently Out of Stock"}
            </div>

            {/* QUANTITY + ADD TO CART + WISHLIST */}
            <div className="pdp-purchase-row">
              <div className="pdp-qty-box" aria-label="Quantity selector">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      displayStock > 0 ? Math.min(displayStock, q + 1) : q + 1
                    )
                  }
                  disabled={displayStock > 0 && quantity >= displayStock}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-dark pdp-add-btn"
                disabled={
                  displayStock < 1 ||
                  (variations.length > 0 && !selectedVariation)
                }
                onClick={handleAddToCart}
              >
                <ShoppingBag size={17} />
                Add to Cart
              </button>

              <button
                type="button"
                className="btn btn-outline-light pdp-wish-btn"
                onClick={() => toggleWishlist(product)}
                aria-label={isWishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
              >
                <Heart
                  size={18}
                  fill={isWishlisted ? "currentColor" : "none"}
                />
              </button>
            </div>

            {/* BUY IT NOW */}
            <button
              type="button"
              className="btn pdp-buy-now-btn"
              disabled={
                displayStock < 1 ||
                (variations.length > 0 && !selectedVariation)
              }
              onClick={handleBuyNow}
            >
              <Zap size={16} />
              Buy It Now
            </button>

            {/* PINCODE DELIVERY CHECKER */}
            <div className="pincode-card">
              <div className="pincode-card-title">
                <Truck size={16} />
                Check Delivery &amp; COD Availability
              </div>
              <form className="pincode-form" onSubmit={handlePincodeSubmit}>
                <input
                  type="text"
                  maxLength={6}
                  inputMode="numeric"
                  placeholder="Enter 6-digit pincode (e.g. 395002)"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                />
                <button type="submit">CHECK</button>
              </form>

              {pincodeResult && (
                <div
                  className={`pincode-result ${
                    pincodeResult.valid ? "ok" : "err"
                  }`}
                >
                  {pincodeResult.valid ? (
                    <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{pincodeResult.message}</span>
                </div>
              )}
            </div>

            {/* MINI TRUST ROW */}
            <div className="pdp-mini-trust">
              <div>
                <ShieldCheck size={20} />
                <span>Authentic Quality</span>
              </div>
              <div>
                <Truck size={20} />
                <span>COD Available</span>
              </div>
              <div>
                <RotateCcw size={20} />
                <span>7-Day Easy Returns</span>
              </div>
            </div>

            {/* ACCORDION TABS */}
            <div className="pdp-accordions">
              <div className="pdp-accordion-item">
                <button
                  type="button"
                  className={`pdp-accordion-trigger ${
                    openAccordion === "description" ? "open" : ""
                  }`}
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "description" ? "" : "description"
                    )
                  }
                >
                  Product Description
                  <ChevronDown size={18} />
                </button>
                {openAccordion === "description" && (
                  <div className="pdp-accordion-body">
                    {product.description ||
                      "Crafted for timeless Indian celebrations, this signature dupatta from Amardeep Dupatta House blends artisanal heritage with rich colour fastness and an effortless, flattering fall."}
                  </div>
                )}
              </div>

              <div className="pdp-accordion-item">
                <button
                  type="button"
                  className={`pdp-accordion-trigger ${
                    openAccordion === "fabric" ? "open" : ""
                  }`}
                  onClick={() =>
                    setOpenAccordion(openAccordion === "fabric" ? "" : "fabric")
                  }
                >
                  Fabric &amp; Dimensions
                  <ChevronDown size={18} />
                </button>
                {openAccordion === "fabric" && (
                  <div className="pdp-accordion-body">
                    <ul className="pdp-spec-list">
                      <li>
                        <strong>Fabric:</strong> {fabrics.join(", ")}
                      </li>
                      <li>
                        <strong>Work / Craft:</strong> {crafts.join(", ")}
                      </li>
                      <li>
                        <strong>Length:</strong>{" "}
                        {selectedSize || selectedVariation?.size || "2.5 meters (approx. 98 inches)"}
                      </li>
                      <li>
                        <strong>Width:</strong> 1.05 meters (approx. 42 inches)
                      </li>
                      <li>
                        <strong>Occasion:</strong> {occasions.join(", ")}
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="pdp-accordion-item">
                <button
                  type="button"
                  className={`pdp-accordion-trigger ${
                    openAccordion === "care" ? "open" : ""
                  }`}
                  onClick={() =>
                    setOpenAccordion(openAccordion === "care" ? "" : "care")
                  }
                >
                  Wash &amp; Care Instructions
                  <ChevronDown size={18} />
                </button>
                {openAccordion === "care" && (
                  <div className="pdp-accordion-body">
                    Dry clean recommended for Banarasi zari, bridal embroidery,
                    and silk weaves. Store wrapped in a breathable muslin cloth
                    away from direct sunlight and moisture. Steam iron on low
                    heat from the reverse side.
                  </div>
                )}
              </div>

              <div className="pdp-accordion-item">
                <button
                  type="button"
                  className={`pdp-accordion-trigger ${
                    openAccordion === "shipping" ? "open" : ""
                  }`}
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "shipping" ? "" : "shipping"
                    )
                  }
                >
                  Shipping &amp; Returns
                  <ChevronDown size={18} />
                </button>
                {openAccordion === "shipping" && (
                  <div className="pdp-accordion-body">
                    Dispatched within 24–48 hours from our Surat flagship store.
                    Free Pan-India shipping on orders above ₹999. Cash on
                    Delivery is available across India. Eligible for easy 7-day
                    returns/exchange if unused with original tags intact.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FULLSCREEN IMAGE ZOOM MODAL */}
      {zoomModalOpen && (
        <div
          className="pdp-zoom-modal"
          onClick={() => setZoomModalOpen(false)}
        >
          <button
            type="button"
            className="pdp-zoom-close"
            onClick={() => setZoomModalOpen(false)}
            aria-label="Close zoom"
          >
            <X size={20} />
          </button>
          <img src={imageUrl(currentMainImage)} alt={product.name} />
        </div>
      )}

      {/* RELATED PRODUCTS */}
      {related.length > 0 && (
        <section className="section-pad container" style={{ paddingTop: 20 }}>
          <div className="section-heading">
            <div>
              <span className="eyebrow">YOU MAY ALSO LIKE</span>
              <h2>
                Pair with More <span>Drapes</span>
              </h2>
            </div>
            <Link className="text-link" to="/products">
              View All Collections →
            </Link>
          </div>

          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
