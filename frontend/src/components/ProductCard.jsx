
import React from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  const { addToCart, wishlist, toggleWishlist } = useStore();

  // CHECK WISHLIST
  const saved = wishlist.some(
    item => item._id === product._id
  );

  // PRODUCT PRICE
  const price = Number(product.price || 0);
  const compareAtPrice = Number(product.compareAtPrice || 0);

  // DISCOUNT
  const discount =
    compareAtPrice > price && compareAtPrice > 0
      ? Math.round(
          ((compareAtPrice - price) / compareAtPrice) * 100
        )
      : 0;

  // SEO FRIENDLY URL
  const productUrl = `/product/${
    product.slug || product._id
  }`;

  // CHECK ACTIVE VARIATIONS
  const hasVariations = (
    product.variations || []
  ).some(
    variation => variation.isActive !== false
  );

  // QUICK ADD TO CART
  const handleQuickAdd = () => {
    // Open details page when variations are available
    if (hasVariations) {
      navigate(productUrl);
      return;
    }

    // CHECK STOCK
    if (Number(product.stock || 0) < 1) {
      alert("This product is currently out of stock.");
      return;
    }

    addToCart(product);
  };

  // WISHLIST
  const handleWishlist = () => {
    toggleWishlist(product);
  };

  return (
    <article className="product-card">

      {/* PRODUCT IMAGE */}
      <div className="product-image-wrap">

        <Link
          to={productUrl}
          aria-label={`View ${product.name}`}
        >
          <img
            src={imageUrl(product.image)}
            alt={product.name}
            loading="lazy"
          />
        </Link>

        {/* DISCOUNT */}
        {discount > 0 && (
          <span className="sale-tag">
            {discount}% OFF
          </span>
        )}

        {/* WISHLIST */}
        <button
          type="button"
          className={`wish-button ${saved ? "saved" : ""}`}
          onClick={handleWishlist}
          aria-label={
            saved
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
        >
          <Heart
            size={18}
            fill={saved ? "currentColor" : "none"}
          />
        </button>

        {/* QUICK ADD */}
        <button
          type="button"
          className="quick-add"
          onClick={handleQuickAdd}
        >
          <ShoppingBag size={15} />

          {hasVariations
            ? "SELECT OPTIONS"
            : "QUICK ADD"}
        </button>

      </div>

      {/* PRODUCT INFORMATION */}
      <div className="product-info">

        <span className="product-category">
          {product.category}
        </span>

        {/* PRODUCT NAME */}
        <Link
          to={productUrl}
          className="product-name"
        >
          {product.name}
        </Link>

        {/* PRODUCT PRICE */}
        <div className="price">
          ₹{price.toLocaleString("en-IN")}

          {compareAtPrice > price && (
            <del>
              ₹{compareAtPrice.toLocaleString("en-IN")}
            </del>
          )}
        </div>

      </div>

    </article>
  );
}
