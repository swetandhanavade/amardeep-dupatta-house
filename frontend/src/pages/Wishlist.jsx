import "./Wishlist.css";
import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";

export default function Wishlist() {
  const { wishlist } = useStore();

  return (
    <main className="container section-pad">
      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR SAVED PIECES</span>
          <h2>
            Saved <span>Wishlist</span> ({wishlist.length})
          </h2>
        </div>
        <Link to="/products" className="text-link">
          Explore More Dupattas →
        </Link>
      </div>

      {wishlist.length > 0 ? (
        <div className="product-grid">
          {wishlist.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Heart size={42} />
          <h2>No saved pieces yet</h2>
          <p>
            Tap the heart icon on any dupatta to save your favourite festive and
            bridal drapes here.
          </p>
          <Link className="btn btn-dark" to="/products">
            Discover the Collection
          </Link>
        </div>
      )}
    </main>
  );
}
