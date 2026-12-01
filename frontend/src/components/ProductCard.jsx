import React from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";

export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();

  const saved = wishlist.some(
    x => x._id === product._id
  );

  const discount =
    product.compareAtPrice > product.price
      ? Math.round(
          (1 - product.price / product.compareAtPrice) * 100
        )
      : 0;

  // Use product slug instead of MongoDB ID
  const productUrl = `/product/${product.slug || product._id}`;

  return (
    <article className="product-card">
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

        {discount > 0 && (
          <span className="sale-tag">
            {discount}% OFF
          </span>
        )}

        <button
          className={`wish-button ${saved ? "saved" : ""}`}
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle wishlist"
        >
          <Heart
            size={18}
            fill={saved ? "currentColor" : "none"}
          />
        </button>

        <button
          className="quick-add"
          onClick={() => addToCart(product)}
        >
          <ShoppingBag size={15} />
          QUICK ADD
        </button>

      </div>

      <div className="product-info">

        <span className="product-category">
          {product.category}
        </span>

        <Link
          to={productUrl}
          className="product-name"
        >
          {product.name}
        </Link>

        <div className="price">
          ₹{Number(product.price).toLocaleString("en-IN")}

          {product.compareAtPrice > product.price && (
            <del>
              ₹{Number(product.compareAtPrice).toLocaleString("en-IN")}
            </del>
          )}
        </div>

      </div>
    </article>
  );
}