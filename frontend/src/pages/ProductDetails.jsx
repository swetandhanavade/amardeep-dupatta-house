
import "./ProductDetails.css";
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import ProductCard from "../components/ProductCard";
import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";

export default function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState("");

  const [selectedVariationId, setSelectedVariationId] = useState("");

  const { addToCart, wishlist, toggleWishlist } = useStore();

  const variations = (product?.variations || []).filter(
    variation => variation.isActive !== false
  );

  const selectedVariation = variations.find(
    variation => variation._id === selectedVariationId
  );

  useEffect(() => {
    setProduct(null);
    setError("");
    setRelated([]);
    setSelectedVariationId("");

    api.get(`/products/${id}`)
      .then(r => {
        const currentProduct = r.data.product;

        setProduct(currentProduct);

        const activeVariations = (currentProduct.variations || [])
          .filter(v => v.isActive !== false);

        if (activeVariations.length > 0) {
          setSelectedVariationId(activeVariations[0]._id);
        }

        api.get("/products", {
          params: { category: currentProduct.category }
        })
          .then(list => {
            setRelated(
              (list.data.products || [])
                .filter(p => p._id !== id)
                .slice(0, 4)
            );
          })
          .catch(() => setRelated([]));
      })
      .catch(() => {
        setError("This product could not be found.");
      });
  }, [id]);

  if (error) {
    return (
      <div className="empty-state">
        <h2>{error}</h2>
      </div>
    );
  }

  if (!product) {
    return <div className="notice">Loading product...</div>;
  }

  // Use variation information when available.
  const displayPrice = selectedVariation
    ? selectedVariation.price
    : product.price;

  const displayComparePrice = selectedVariation
    ? selectedVariation.compareAtPrice
    : product.compareAtPrice;

  const displayStock = selectedVariation
    ? selectedVariation.stock
    : product.stock;

  const displayImage = selectedVariation?.image || product.image;

  // Select a variation while preserving the other selections
  const updateVariation = (field, value) => {
    const current = selectedVariation || variations[0];

    if (!current) return;

    const candidates = variations.filter(
      variation => variation[field] === value
    );

    if (!candidates.length) return;

    const matching = candidates.find(variation =>
      Object.keys(current).every(key => {
        if (
          key === "_id" ||
          key === field ||
          key === "createdAt" ||
          key === "updatedAt"
        ) {
          return true;
        }

        if (["color", "fabric", "size"].includes(key)) {
          return variation[key] === current[key];
        }

        return true;
      })
    );

    setSelectedVariationId(
      (matching || candidates[0])._id
    );
  };

  // Add the selected variation to cart
  const handleAddToCart = () => {
    if (variations.length > 0 && !selectedVariation) {
      alert("Please select a product variation.");
      return;
    }

    if (displayStock < 1) {
      alert("This variation is currently out of stock.");
      return;
    }

    const cartProduct = {
      ...product,
      price: displayPrice,
      compareAtPrice: displayComparePrice,
      stock: displayStock,
      image: displayImage,
      fabric: selectedVariation?.fabric || product.fabric,

      // Keep selected variation information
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

  return (
    <>
      <main className="detail-page container section-pad">

        <div className="detail-image">
          <img
            src={imageUrl(displayImage)}
            alt={product.name}
          />
        </div>

        <div className="detail-copy">

          <span className="eyebrow">
            {product.category} · AMARDEEP EDIT
          </span>

          <h1>{product.name}</h1>

          <div className="price detail-price">
            ₹{displayPrice.toLocaleString("en-IN")}

            {displayComparePrice > displayPrice && (
              <del>
                ₹{displayComparePrice.toLocaleString("en-IN")}
              </del>
            )}
          </div>

          <p>
            {product.description ||
              "A thoughtfully selected piece celebrating the beauty of Indian textile traditions. Perfect for festive moments, celebrations and gifting."}
          </p>

          {variations.length > 0 ? (
            <div className="product-variation-section">

              <h3>Select Product Variation</h3>

              <div className="variation-field">
                <label>Colour</label>

                <select
                  value={selectedVariation?.color || ""}
                  onChange={e =>
                    updateVariation("color", e.target.value)
                  }
                >
                  {[...new Set(variations.map(v => v.color))].map(color => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>

              <div className="variation-field">
                <label>Fabric</label>

                <select
                  value={selectedVariation?.fabric || ""}
                  onChange={e =>
                    updateVariation("fabric", e.target.value)
                  }
                >
                  {[...new Set(variations.map(v => v.fabric))].map(fabric => (
                    <option key={fabric} value={fabric}>
                      {fabric}
                    </option>
                  ))}
                </select>
              </div>

              <div className="variation-field">
                <label>Size / Length</label>

                <select
                  value={selectedVariation?.size || ""}
                  onChange={e =>
                    updateVariation("size", e.target.value)
                  }
                >
                  {[...new Set(variations.map(v => v.size))].map(size => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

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
            <>
              {product.fabric && (
                <p>
                  <b>Fabric:</b> {product.fabric}
                </p>
              )}
            </>
          )}

          <p>
            <b>Availability:</b>{" "}
            {displayStock > 0
              ? `${displayStock} available`
              : "Out of stock"}
          </p>

          <div className="detail-actions">

            <button
              className="btn btn-dark"
              disabled={displayStock < 1 || (variations.length > 0 && !selectedVariation)}
              onClick={handleAddToCart}
            >
              <ShoppingBag size={17} />
              ADD TO BAG
            </button>

            <button
              className="btn btn-outline-light"
              onClick={() => toggleWishlist(product)}
            >
              <Heart
                size={17}
                fill={
                  wishlist.some(x => x._id === product._id)
                    ? "currentColor"
                    : "none"
                }
              />
              SAVE
            </button>

          </div>

          <div className="detail-note">
            ✧ Secure checkout &nbsp; · &nbsp;
            Pan-India delivery &nbsp; · &nbsp;
            Personal assistance
          </div>

        </div>
      </main>

      {related.length > 0 && (
        <section className="products-section section-pad container">

          <div className="section-heading">
            <div>
              <span className="eyebrow">YOU MAY ALSO LIKE</span>
              <h2>
                Explore more <i>collections.</i>
              </h2>
            </div>

            <Link className="text-link" to="/products">
              VIEW ALL COLLECTIONS ↗
            </Link>
          </div>

          <div className="product-grid">
            {related.map(item => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>

        </section>
      )}
    </>
  );
}
