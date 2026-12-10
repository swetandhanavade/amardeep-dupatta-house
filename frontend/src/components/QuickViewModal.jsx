import "./QuickViewModal.css";
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { X, ShoppingBag, Heart } from "lucide-react";

import { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import {
  formatINR,
  getProductDiscount,
  getProductFabrics,
  getProductGallery,
  getProductSku
} from "../utils/productHelpers";

export default function QuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    wishlist,
    toggleWishlist
  } = useStore();

  const [selectedVariationId, setSelectedVariationId] = useState("");
  const [activeImage, setActiveImage] = useState("");
  const [brokenUrls, setBrokenUrls] = useState([]);

  const variations = (quickViewProduct?.variations || []).filter(
    (v) => v.isActive !== false
  );

  const selectedVariation = variations.find(
    (v) => String(v._id) === String(selectedVariationId)
  );

  useEffect(() => {
    if (!quickViewProduct) return;
    setBrokenUrls([]);
    const activeVars = (quickViewProduct.variations || []).filter(
      (v) => v.isActive !== false
    );
    const sortedVars = [...activeVars].sort(
      (a, b) => Number(a.price || 0) - Number(b.price || 0)
    );
    const firstVar = sortedVars[0] || null;
    setSelectedVariationId(firstVar?._id || "");
    setActiveImage(firstVar?.image || quickViewProduct.image || "");
  }, [quickViewProduct]);

  useEffect(() => {
    if (selectedVariation?.image) {
      setActiveImage(selectedVariation.image);
    }
  }, [selectedVariation]);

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

  const price = selectedVariation
    ? Number(selectedVariation.price)
    : Number(quickViewProduct.price || 0);
  const compareAtPrice = selectedVariation
    ? Number(selectedVariation.compareAtPrice || 0)
    : Number(quickViewProduct.compareAtPrice || 0);
  const stock = selectedVariation
    ? Number(selectedVariation.stock || 0)
    : Number(quickViewProduct.stock || 0);
  const discount = getProductDiscount(price, compareAtPrice);
  const fabrics = getProductFabrics(quickViewProduct);
  const sku = getProductSku(quickViewProduct, selectedVariation);
  const saved = wishlist.some((item) => item._id === quickViewProduct._id);

  const colors = [...new Set(variations.map((v) => v.color).filter(Boolean))];
  const sizes = [...new Set(variations.map((v) => v.size).filter(Boolean))];

  const updateVariation = (field, value) => {
    if (!variations.length) return;
    const current = selectedVariation || variations[0];
    const desired = { color: current.color, size: current.size, [field]: value };
    const match =
      variations.find(
        (v) => v.color === desired.color && v.size === desired.size
      ) || variations.find((v) => v[field] === value);
    if (match) setSelectedVariationId(match._id);
  };

  const handleAdd = () => {
    const ok = addToCart({
      ...quickViewProduct,
      price,
      compareAtPrice,
      stock,
      image: selectedVariation?.image || quickViewProduct.image,
      variationId: selectedVariation?._id || null,
      selectedVariation: selectedVariation
        ? {
            _id: selectedVariation._id,
            color: selectedVariation.color,
            size: selectedVariation.size,
            sku: selectedVariation.sku,
            image: selectedVariation.image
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
              Length: {selectedVariation?.size || "2.5 meters"}
            </span>
            <span className="qv-spec-pill">
              {stock > 0 ? `In Stock (${stock})` : "Out of Stock"}
            </span>
          </div>

          {variations.length > 0 && (
            <div className="qv-variations">
              {colors.length > 0 && (
                <div className="qv-var-group">
                  <label>Colour: {selectedVariation?.color}</label>
                  <div className="qv-var-pills">
                    {colors.map((c) => (
                      <button
                        type="button"
                        key={c}
                        className={`qv-var-pill ${
                          selectedVariation?.color === c ? "active" : ""
                        }`}
                        onClick={() => updateVariation("color", c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {sizes.length > 0 && (
                <div className="qv-var-group">
                  <label>Size / Length: {selectedVariation?.size}</label>
                  <div className="qv-var-pills">
                    {sizes.map((s) => (
                      <button
                        type="button"
                        key={s}
                        className={`qv-var-pill ${
                          selectedVariation?.size === s ? "active" : ""
                        }`}
                        onClick={() => updateVariation("size", s)}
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
              {stock < 1 ? "Out of Stock" : "Add to Bag"}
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
