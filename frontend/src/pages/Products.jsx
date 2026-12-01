
import "./Products.css";
import React, { useEffect, useState } from "react";
import {
  useSearchParams,
  useParams,
  useNavigate,
  Link
} from "react-router-dom";

import api from "../api";
import ProductCard from "../components/ProductCard";

const categories = [
  "",
  "Bridal Dupatta",
  "Bandhani",
  "Designer Dupatta",
  "Floral Dupatta",
  "White Embroidery",
  "Red Net Dupatta",
  "Party Wear",
];

const categorySlugMap = {
  "Bridal Dupatta": "bridal-dupatta",
  Bandhani: "bandhani",
  "Designer Dupatta": "designer-dupatta",
  "Floral Dupatta": "floral-dupatta",
  "White Embroidery": "white-embroidery",
  "Red Net Dupatta": "red-net-dupatta",
  "Party Wear": "party-wear",
};

const categoryAliases = {
  "bridal-dupatta": [
    "bridal-dupatta",
    "bridal",
    "bridal-dupattas",
    "bridal-collection",
  ],
  bandhani: ["bandhani", "bandhani-dupatta"],
  "designer-dupatta": [
    "designer-dupatta",
    "designer",
    "designer-dupattas",
  ],
  "floral-dupatta": [
    "floral-dupatta",
    "floral",
    "floral-dupattas",
  ],
  "white-embroidery": [
    "white-embroidery",
    "white-embroidered-dupatta",
    "white-dupatta",
  ],
  "red-net-dupatta": [
    "red-net-dupatta",
    "red-net",
    "red-dupatta",
  ],
  "party-wear": [
    "party-wear",
    "partywear",
    "party-dupatta",
  ],
};

const normalizeSlug = (value = "") =>
  value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const getCategorySlug = (categoryName = "") =>
  categorySlugMap[categoryName] || normalizeSlug(categoryName);

const getCategoryName = (slug = "") => {
  const normalizedSlug = normalizeSlug(slug);

  const found = Object.entries(categorySlugMap).find(
    ([, value]) => value === normalizedSlug
  );

  return found ? found[0] : slug;
};

const matchesCategory = (productCategory, selectedCategory) => {
  if (!selectedCategory) return true;

  const productSlug = normalizeSlug(productCategory);
  const selectedSlug = normalizeSlug(selectedCategory);

  const aliases = categoryAliases[selectedSlug] || [selectedSlug];

  return aliases.includes(productSlug);
};

export default function Products() {
  const [params] = useSearchParams();
  const { category: routeCategory } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");

  const search = params.get("search") || "";
  const collection = params.get("collection") || "";

  // CATEGORY FROM URL
  const urlCategory = routeCategory
    ? getCategoryName(routeCategory)
    : params.get("category") || "";

  // UPDATE CATEGORY
  useEffect(() => {
    setCategory(urlCategory);
  }, [urlCategory]);

  // FETCH ALL PRODUCTS
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      setLoading(true);

      try {
        const query = {};

        if (search) {
          query.search = search;
        }

        if (collection === "Best Sellers") {
          query.featured = "true";
        } else if (collection === "New Arrivals") {
          query.collection = collection;
        }

        const response = await api.get("/products", {
          params: query,
        });

        if (isMounted) {
          // SHOW ALL PRODUCTS RECEIVED FROM API
          // Do not filter by active or isActive here.
          const fetchedProducts = response.data.products || [];

          console.log(
            "Total products received from API:",
            fetchedProducts.length
          );

          setProducts(fetchedProducts);
        }
      } catch (error) {
        console.error("Failed to load products:", error);

        if (isMounted) {
          setProducts([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [search, collection]);

  // FILTER BY CATEGORY
  const filteredProducts = products.filter((product) =>
    matchesCategory(product.category, category)
  );

  // SORT PRODUCTS
  const visible = [...filteredProducts].sort((a, b) => {
    if (sort === "low") {
      return Number(a.price || 0) - Number(b.price || 0);
    }

    if (sort === "high") {
      return Number(b.price || 0) - Number(a.price || 0);
    }

    return (
      new Date(b.createdAt || 0) -
      new Date(a.createdAt || 0)
    );
  });

  // PAGE TITLE
  const title = search
    ? `Search: ${search}`
    : collection || category || "All Collections";

  // CATEGORY NAVIGATION
  const handleCategoryChange = (selectedCategory) => {
    setCategory(selectedCategory);

    if (!selectedCategory) {
      navigate("/collections");
      return;
    }

    const slug = getCategorySlug(selectedCategory);
    navigate(`/collections/${slug}`);
  };

  return (
    <main className="catalog-page section-pad container">

      {/* PAGE HEADING */}
      <div className="catalog-heading">
        <span className="eyebrow">
          AMARDEEP DUPATTA HOUSE
        </span>

        <h1>{title}</h1>

        <p>
          {collection === "Best Sellers"
            ? "Our most-loved designs, selected by customers."
            : collection === "New Arrivals"
            ? "Fresh designs and the latest additions to our collection."
            : category
            ? `Explore our beautiful ${category} collection.`
            : "Explore traditional, designer and embroidered dupattas."}
        </p>
      </div>

      {/* CATEGORY FILTER + SORT */}
      <div className="catalog-toolbar">

        <div className="category-filters">
          {categories.map((c) => {
            const active =
              normalizeSlug(category) === normalizeSlug(c);

            return (
              <button
                className={active ? "active" : ""}
                key={c || "all"}
                onClick={() => handleCategoryChange(c)}
              >
                {c || "ALL"}
              </button>
            );
          })}
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Sort: Newest</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>

      </div>

      {/* PRODUCTS */}
      {loading ? (
        <p className="notice">
          Loading collection...
        </p>
      ) : visible.length > 0 ? (
        <>
          <p className="product-count">
            Showing {visible.length} products
          </p>

          <div className="product-grid">
            {visible.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <h2>No pieces found just yet</h2>

          <p>
            {collection === "Best Sellers"
              ? "Mark products as Featured in the admin panel to show them here."
              : category
              ? `No products found in ${category}. Try another collection.`
              : "Try another category or explore all collections."}
          </p>

          <button onClick={() => handleCategoryChange("")}>
            Explore All Collections
          </button>
        </div>
      )}

      {/* MORE COLLECTIONS */}
      <section className="more-collections">
        <span className="eyebrow">
          KEEP EXPLORING
        </span>

        <h2>
          More beautiful <i>collections.</i>
        </h2>

        <div>
          <Link to="/products?collection=New%20Arrivals">
            New Arrivals ↗
          </Link>

          <Link to="/products?collection=Best%20Sellers">
            Best Sellers ↗
          </Link>

          <Link to="/collections">
            All Collections ↗
          </Link>
        </div>
      </section>

    </main>
  );
}
