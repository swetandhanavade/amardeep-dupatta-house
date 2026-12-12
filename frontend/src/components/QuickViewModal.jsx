import "./QuickViewModal.css";
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { X, ShoppingBag, Heart } from "lucide-react";

import { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import {
  formatINR,
  getDefaultVariationSelection,
  getProductDiscount,
  getProductFabrics,
  getProductGallery,
  resolveVariationSelection
} from "../utils/productHelpers";

export default function QuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    wishlist,
    toggleWishlist
  } = useStore();

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [activeImage, setActiveImage] = useState("");
  const [brokenUrls, setBrokenUrls] = useState([]);

  const {
    variations,
    colors,
    sizes,
    effectiveVariation: selectedVariation,
    price,
    compareAtPrice,
    stock,
    image: resolvedImage,
    sku,
    variationId
  } = resolveVariationSelection(quickViewProduct, selectedColor, selectedSize);

  useEffect(() => {
    if (!quickViewProduct) return;
    setBrokenUrls([]);
    const defaults = getDefaultVariationSelection(quickViewProduct);
    setSelectedColor(defaults.color);
    setSelectedSize(defaults.size);
    const initialResolved = resolveVariationSelection(
      quickViewProduct,
      defaults.color,
      defaults.size
    );
    setActiveImage(initialResolved.image || quickViewProduct.image || "");
  }, [quickViewProduct]);

  useEffect(() => {
    if (resolvedImage) {
      setActiveImage(resolvedImage);
    }
  }, [resolvedImage]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && quickViewProduct) closeQuickView();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickViewProduct, closeQuickView]);

  const gallery = useMemo(
    () =>
      getProductGallery(quickViewProduct, selectedVariation).filter(
        (img) => !brokenUrls.includes(img)
      ),
    [quickViewProduct, selectedVariation, brokenUrls]
  );

  if (!quickViewProduct) return null;

  const markBroken = (url) => {
    setBrokenUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  const displayMainImg =
    activeImage && !brokenUrls.includes(activeImage)
      ? activeImage
      : gallery[0] || quickViewProduct.image;

  const discount = getProductDiscount(price, compareAtPrice);
  const fabrics = getProductFabrics(quickViewProduct);
  const saved = wishlist.some((item) => item._id === quickViewProduct._id);

  const handleAdd = () => {
    const ok = addToCart({
      ...quickViewProduct,
      price,
      compareAtPrice,
      stock,
      image: resolvedImage || quickViewProduct.image,
      color: selectedColor || selectedVariation?.color || "",
      size: selectedSize || selectedVariation?.size || "",
      sku,
      variationId: variationId || null,
      selectedVariation: selectedVariation
        ? {
            _id: selectedVariation._id,
            color: selectedColor || selectedVariation.color,
            size: selectedSize || selectedVariation.size,
            price,
            compareAtPrice,
            stock,
            sku: selectedVariation.sku,
            image: resolvedImage || selectedVariation.image
          }
        : null
    });
    if (ok) closeQuickView();
  };

  return (
    <div className="qv-overlay" onClick={closeQuickView}>
      <div
        className="qv-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={`Quick view: ${quickViewProduct.name}`}
      >
        <button
          type="button"
          className="qv-close"
          onClick={closeQuickView}
          aria-label="Close quick view"
        >
          <X size={18} />
        </button>

        <div className="qv-gallery">
          <img
            className="qv-main-img"
            src={imageUrl(displayMainImg)}
            alt={quickViewProduct.name}
            onError={() => markBroken(displayMainImg)}
          />
          {gallery.length > 1 && (
            <div className="qv-thumbs">
              {gallery.map((img) => (
                <button
                  type="button"
                  key={img}
                  className={displayMainImg === img ? "active" : ""}
                  onClick={() => setActiveImage(img)}
                >
                  <img
                    src={imageUrl(img)}
                    alt=""
                    onError={() => markBroken(img)}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="qv-info">
          <span className="eyebrow">
            {quickViewProduct.category} · SKU {sku}
          </span>

          <h2 className="qv-title">{quickViewProduct.name}</h2>

          <div className="qv-price-row">
            <span className="qv-price">{formatINR(price)}</span>
            {compareAtPrice > price && (
              <span className="qv-mrp">{formatINR(compareAtPrice)}</span>
            )}
            {discount > 0 && <span className="qv-discount">{discount}% OFF</span>}
          </div>

          <p className="qv-desc">
            {quickViewProduct.description ||
              "Handpicked heritage dupatta from Amardeep Dupatta House, finished with traditional artistry and a graceful 2.5m drape."}
          </p>

          <div className="qv-specs">
            {fabrics.map((f) => (
              <span className="qv-spec-pill" key={f}>
                Fabric: {f}
              </span>
            ))}
            <span className="qv-spec-pill">
              Length: {selectedSize || selectedVariation?.size || "2.5 meters"}
            </span>
            <span className="qv-spec-pill">
              {stock > 0 ? `In Stock (${stock})` : "Out of Stock"}
            </span>
          </div>

          {variations.length > 0 && (
            <div className="qv-variations">
              {colors.length > 0 && (
                <div className="qv-var-group">
                  <label>Colour: {selectedColor || selectedVariation?.color}</label>
                  <div className="qv-var-pills">
                    {colors.map((c) => (
                      <button
                        type="button"
                        key={c}
                        className={`qv-var-pill ${
                          selectedColor === c ? "active" : ""
                        }`}
                        onClick={() => setSelectedColor(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {sizes.length > 0 && (
                <div className="qv-var-group">
                  <label>Size / Length: {selectedSize || selectedVariation?.size}</label>
                  <div className="qv-var-pills">
                    {sizes.map((s) => (
                      <button
                        type="button"
                        key={s}
                        className={`qv-var-pill ${
                          selectedSize === s ? "active" : ""
                        }`}
                        onClick={() => setSelectedSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="qv-actions">
            <button
              type="button"
              className="btn btn-dark"
              disabled={stock < 1}
              onClick={handleAdd}
            >
              <ShoppingBag size={16} />
              {stock < 1 ? "Out of Stock" : "Add to Cart"}
            </button>

            <button
              type="button"
              className="btn btn-outline-light"
              onClick={() => toggleWishlist(quickViewProduct)}
              aria-label="Toggle wishlist"
            >
              <Heart size={16} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>

          <Link
            to={`/product/${quickViewProduct.slug || quickViewProduct._id}`}
            className="qv-details-link"
            onClick={closeQuickView}
          >
            View Full Product Details &amp; Pincode Check →
          </Link>
        </div>
      </div>
    </div>
  );
}
