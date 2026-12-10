import React, { useState } from "react";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { Link } from "react-router-dom";

import { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import {
  formatINR,
  getProductDiscount,
  getProductDisplayPricing,
  getProductFabrics,
  getProductGallery
} from "../utils/productHelpers";

export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist, openQuickView } = useStore();
  const [primaryBroken, setPrimaryBroken] = useState(false);
  const [secondaryBroken, setSecondaryBroken] = useState(false);

  const saved = wishlist.some((item) => item._id === product._id);

  const { price, compareAtPrice, hasRange } = getProductDisplayPricing(product);
  const discount = getProductDiscount(price, compareAtPrice);

  const productUrl = `/product/${product.slug || product._id}`;
  const gallery = getProductGallery(product);
  const secondaryImage = gallery.length > 1 ? gallery[1] : null;
  const primaryFabric = getProductFabrics(product)[0];

  const hasVariations = (product.variations || []).some(
    (variation) => variation.isActive !== false
  );

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (hasVariations) {
      openQuickView(product);
      return;
    }

    addToCart(product);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Link
          to={productUrl}
          className="product-image-link"
          aria-label={`View ${product.name}`}
        >
          <img
            className="product-image-primary"
            src={
              primaryBroken
                ? "/images/red-embroidered-dupatta.jfif"
                : imageUrl(product.image)
            }
            alt={product.name}
            loading="lazy"
            onError={() => setPrimaryBroken(true)}
          />
          {secondaryImage && !secondaryBroken && (
            <img
              className="product-image-secondary"
              src={imageUrl(secondaryImage)}
              alt={`${product.name} alternate view`}
              loading="lazy"
              onError={() => setSecondaryBroken(true)}
            />
          )}
        </Link>

        {/* Badges */}
        <div className="product-badges">
          {discount > 0 && <span className="sale-tag">{discount}% OFF</span>}
          {product.collection === "New Arrivals" && (
            <span className="collection-tag">New</span>
          )}
        </div>

        {/* Wishlist & Quick View Icons */}
        <div className="product-card-actions-top">
          <button
            type="button"
            className={`wish-button ${saved ? "saved" : ""}`}
            onClick={handleWishlist}
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart size={16} fill={saved ? "currentColor" : "none"} />
          </button>

          <button
            type="button"
            className="quickview-icon-btn"
            onClick={handleQuickView}
            aria-label={`Quick view ${product.name}`}
          >
            <Eye size={16} />
          </button>
        </div>

        {/* Quick Add Bar */}
        <div className="product-hover-bar">
          <button type="button" className="quick-add" onClick={handleQuickAdd}>
            <ShoppingBag size={14} />
            {hasVariations ? "Select Options" : "Add to Bag"}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="product-info">
        <div className="product-meta-row">
          <span className="product-category">{product.category}</span>
          {primaryFabric && (
            <span className="product-fabric-pill">{primaryFabric}</span>
          )}
        </div>

        <Link to={productUrl} className="product-name">
          {product.name}
        </Link>

        <div className="price-row">
          <div className="price">
            {hasRange && <span className="price-from">From </span>}
            {formatINR(price)}
            {compareAtPrice > price && <del>{formatINR(compareAtPrice)}</del>}
          </div>
          {discount > 0 && (
            <span className="price-save-label">
              Save {formatINR(compareAtPrice - price)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
