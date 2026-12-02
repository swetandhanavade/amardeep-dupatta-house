
import "./ProductDetails.css";

import React, { useEffect, useState } from "react";
import {
  useParams,
  Link,
  useNavigate
} from "react-router-dom";

import {
  Heart,
  ShoppingBag
} from "lucide-react";

import ProductCard from "../components/ProductCard";
import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";

export default function ProductDetails() {
  const { slug, id } = useParams();

  const productIdentifier = slug || id;

  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState("");
  const [selectedVariationId, setSelectedVariationId] = useState("");

  const {
    addToCart,
    wishlist,
    toggleWishlist
  } = useStore();

  // ACTIVE VARIATIONS
  const variations = (product?.variations || []).filter(
    variation => variation.isActive !== false
  );

  // SELECTED VARIATION
  const selectedVariation = variations.find(
    variation =>
      String(variation._id) === String(selectedVariationId)
  );

  // LOAD PRODUCT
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
      setSelectedVariationId("");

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

        // SET PRODUCT
        setProduct(currentProduct);

        // REDIRECT OLD MONGODB ID TO PRODUCT SLUG
        if (
          currentProduct.slug &&
          productIdentifier !== currentProduct.slug
        ) {
          navigate(
            `/product/${encodeURIComponent(currentProduct.slug)}`,
            {
              replace: true
            }
          );
        }

        // SELECT FIRST ACTIVE VARIATION
        const activeVariations = (
          currentProduct.variations || []
        ).filter(
          variation => variation.isActive !== false
        );

        if (activeVariations.length > 0) {
          setSelectedVariationId(
            activeVariations[0]._id
          );
        }

        // LOAD RELATED PRODUCTS
        try {
          const listResponse = await api.get("/products", {
            params: {
              category: currentProduct.category
            }
          });

          if (cancelled) return;

          setRelated(
            (listResponse.data.products || [])
              .filter(
                item => item._id !== currentProduct._id
              )
              .slice(0, 4)
          );
        } catch (relatedError) {
          console.error(
            "Related products error:",
            relatedError
          );

          if (!cancelled) {
            setRelated([]);
          }
        }

      } catch (err) {
        console.error(
          "Product details error:",
          err
        );

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "This product could not be found."
          );
        }
      }
    };

    loadProduct();

    return () => {
      cancelled = true;
    };

  }, [productIdentifier, navigate]);

  // LOADING
  if (!product && !error) {
    return (
      <div className="notice">
        Loading product...
      </div>
    );
  }

  // ERROR
  if (error) {
    return (
      <div className="empty-state">

        <h2>{error}</h2>

        <Link
          to="/products"
          className="btn btn-dark"
        >
          Browse Products
        </Link>

      </div>
    );
  }

  if (!product) return null;

  // PRICE
  const displayPrice = selectedVariation
    ? Number(selectedVariation.price)
    : Number(product.price || 0);

  const displayComparePrice = selectedVariation
    ? Number(selectedVariation.compareAtPrice || 0)
    : Number(product.compareAtPrice || 0);

  // STOCK
  const displayStock = selectedVariation
    ? Number(selectedVariation.stock || 0)
    : Number(product.stock || 0);

  // IMAGE
  const displayImage =
    selectedVariation?.image || product.image;

  // UNIQUE COLOURS
  const colors = [
    ...new Set(
      variations.map(v => v.color).filter(Boolean)
    )
  ];

  // UNIQUE FABRICS
  const fabrics = [
    ...new Set(
      variations.map(v => v.fabric).filter(Boolean)
    )
  ];

  // UNIQUE SIZES
  const sizes = [
    ...new Set(
      variations.map(v => v.size).filter(Boolean)
    )
  ];

  // UPDATE SELECTED VARIATION
  const updateVariation = (field, value) => {
    if (!variations.length) return;

    const current = selectedVariation || variations[0];

    const desired = {
      color: current.color,
      fabric: current.fabric,
      size: current.size,
      [field]: value
    };

    let matching = variations.find(
      variation =>
        variation.color === desired.color &&
        variation.fabric === desired.fabric &&
        variation.size === desired.size
    );

    if (!matching) {
      matching = variations.find(
        variation => variation[field] === value
      );
    }

    if (matching) {
      setSelectedVariationId(matching._id);
    }
  };

  // ADD TO CART
  const handleAddToCart = () => {
    if (variations.length > 0 && !selectedVariation) {
      alert("Please select a product variation.");
      return;
    }

    if (displayStock < 1) {
      alert("This product is currently out of stock.");
      return;
    }

    const cartProduct = {
      ...product,

      price: displayPrice,
      compareAtPrice: displayComparePrice,
      stock: displayStock,
      image: displayImage,

      variationId: selectedVariation?._id || null,

      selectedVariation: selectedVariation
        ? {
            color: selectedVariation.color,
            fabric: selectedVariation.fabric,
            size: selectedVariation.size,
            sku: selectedVariation.sku,
            image: selectedVariation.image
          }
        : null
    };

    addToCart(cartProduct);
  };

  // WISHLIST
  const isWishlisted = wishlist.some(
    item => item._id === product._id
  );

  // TOGGLE WISHLIST
  const handleWishlist = () => {
    toggleWishlist(product);
  };

  return (
    <>
      <main className="detail-page container section-pad">

        {/* PRODUCT IMAGE */}
        <div className="detail-image">
          <img
            src={imageUrl(displayImage)}
            alt={product.name}
          />
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="detail-copy">

          <span className="eyebrow">
            {product.category} · AMARDEEP EDIT
          </span>

          <h1>{product.name}</h1>

          {/* PRICE */}
          <div className="price detail-price">

            ₹{displayPrice.toLocaleString("en-IN")}

            {displayComparePrice > displayPrice && (
              <del>
                ₹{displayComparePrice.toLocaleString("en-IN")}
              </del>
            )}

          </div>

          {/* DESCRIPTION */}
          <p>
            {product.description ||
              "A thoughtfully selected piece celebrating the beauty of Indian textile traditions. Perfect for festive moments, celebrations and gifting."}
          </p>

          {/* PRODUCT VARIATIONS */}
          {variations.length > 0 ? (

            <div className="product-variation-section">

              <h3>Select Product Variation</h3>

              {/* COLOUR */}
              <div className="variation-field">

                <label htmlFor="variation-color">
                  Colour
                </label>

                <select
                  id="variation-color"
                  value={selectedVariation?.color || ""}
                  onChange={e =>
                    updateVariation("color", e.target.value)
                  }
                >
                  {colors.map(color => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>

              </div>

              {/* FABRIC */}
              <div className="variation-field">

                <label htmlFor="variation-fabric">
                  Fabric
                </label>

                <select
                  id="variation-fabric"
                  value={selectedVariation?.fabric || ""}
                  onChange={e =>
                    updateVariation("fabric", e.target.value)
                  }
                >
                  {fabrics.map(fabric => (
                    <option key={fabric} value={fabric}>
                      {fabric}
                    </option>
                  ))}
                </select>

              </div>

              {/* SIZE */}
              <div className="variation-field">

                <label htmlFor="variation-size">
                  Size / Length
                </label>

                <select
                  id="variation-size"
                  value={selectedVariation?.size || ""}
                  onChange={e =>
                    updateVariation("size", e.target.value)
                  }
                >
                  {sizes.map(size => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>

              </div>

              {/* SELECTED VARIATION */}
              {selectedVariation && (
                <div className="selected-variation-info">

                  {selectedVariation.sku && (
                    <p>
                      <b>SKU:</b> {selectedVariation.sku}
                    </p>
                  )}

                  <p>
                    <b>Selected:</b>{" "}
                    {selectedVariation.color} ·{" "}
                    {selectedVariation.fabric} ·{" "}
                    {selectedVariation.size}
                  </p>

                </div>
              )}

            </div>

          ) : (
            product.fabric && (
              <p>
                <b>Fabric:</b> {product.fabric}
              </p>
            )
          )}

          {/* AVAILABILITY */}
          <p>
            <b>Availability:</b>{" "}
            {displayStock > 0
              ? `${displayStock} available`
              : "Out of stock"}
          </p>

          {/* ACTION BUTTONS */}
          <div className="detail-actions">

            <button
              type="button"
              className="btn btn-dark"
              disabled={
                displayStock < 1 ||
                (variations.length > 0 && !selectedVariation)
              }
              onClick={handleAddToCart}
            >
              <ShoppingBag size={17} />
              ADD TO BAG
            </button>

            <button
              type="button"
              className="btn btn-outline-light"
              onClick={handleWishlist}
            >
              <Heart
                size={17}
                fill={isWishlisted ? "currentColor" : "none"}
              />
              SAVE
            </button>

          </div>

          {/* DELIVERY NOTE */}
          <div className="detail-note">
            ✧ Secure checkout &nbsp; · &nbsp;
            Pan-India delivery &nbsp; · &nbsp;
            Personal assistance
          </div>

        </div>
      </main>

      {/* RELATED PRODUCTS */}
      {related.length > 0 && (

        <section className="products-section section-pad container">

          <div className="section-heading">

            <div>
              <span className="eyebrow">
                YOU MAY ALSO LIKE
              </span>

              <h2>
                Explore more <i>collections.</i>
              </h2>
            </div>

            <Link
              className="text-link"
              to="/products"
            >
              VIEW ALL COLLECTIONS ↗
            </Link>

          </div>

          <div className="product-grid">

            {related.map(item => (
              <ProductCard
                key={item._id}
                product={item}
              />
            ))}

          </div>

        </section>
      )}
    </>
  );
}
