
import "./Products.css";
import React, { useEffect, useState } from "react";
<<<<<<< HEAD
import { useSearchParams, useParams, useNavigate, Link } from "react-router-dom";
=======
import { useSearchParams, Link } from "react-router-dom";
>>>>>>> e72afc6 (Updated project code)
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

  bandhani: [
    "bandhani",
    "bandhani-dupatta",
  ],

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

const normalizeSlug = (value = "") => {
  return value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

const getCategorySlug = (categoryName = "") => {
  return categorySlugMap[categoryName] || normalizeSlug(categoryName);
};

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
<<<<<<< HEAD
  const { category: routeCategory } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
=======

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(
    params.get("category") || ""
  );

>>>>>>> e72afc6 (Updated project code)
  const [sort, setSort] = useState("newest");

  const search = params.get("search") || "";
  const collection = params.get("collection") || "";

<<<<<<< HEAD
  // Get category from URL
  const urlCategory = routeCategory
    ? getCategoryName(routeCategory)
    : params.get("category") || "";

  // Update selected category whenever URL changes
  useEffect(() => {
    setCategory(urlCategory);
  }, [urlCategory]);

  // Fetch products
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      setLoading(true);

      try {
        const query = {};

        if (search) {
          query.search = search;
        }

        if (
          collection === "Best Sellers" ||
          collection === "New Arrivals"
        ) {
          query.collection = collection;
        }

        // IMPORTANT:
        // Category is filtered on frontend so category slug
        // and database category variations do not cause issues.
        const response = await api.get("/products", {
          params: query,
        });

        if (isMounted) {
          setProducts(response.data.products || []);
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

  // Filter products by category
  const filteredProducts = products.filter((product) => {
    return matchesCategory(product.category, category);
  });

  // Sort products
  const visible = [...filteredProducts].sort((a, b) => {
    if (sort === "low") {
      return Number(a.price || 0) - Number(b.price || 0);
    }

    if (sort === "high") {
      return Number(b.price || 0) - Number(a.price || 0);
=======
  useEffect(() => {
    setCategory(params.get("category") || "");
  }, [params]);

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);

        const query = {};

        if (category) query.category = category;
        if (search) query.search = search;

        // Apply collection filtering
        if (collection && collection !== "All Collections") {
          if (collection === "Best Sellers") {
            query.featured = "true";
          } else {
            query.collection = collection;
          }
        }

        const response = await api.get("/products", {
          params: query
        });

        if (!cancelled) {
          const fetchedProducts = response.data.products || [];

          // Do not display inactive products
          const activeProducts = fetchedProducts.filter(
            product =>
              product.isActive !== false &&
              product.active !== false
          );

          setProducts(activeProducts);
        }

      } catch (error) {
        console.error("Products loading error:", error);

        if (!cancelled) {
          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [category, search, collection]);

  const visible = [...products].sort((a, b) => {
    if (sort === "low") {
      return a.price - b.price;
    }

    if (sort === "high") {
      return b.price - a.price;
>>>>>>> e72afc6 (Updated project code)
    }

    return (
      new Date(b.createdAt || 0) -
      new Date(a.createdAt || 0)
    );
  });

<<<<<<< HEAD
  // Page title
=======
>>>>>>> e72afc6 (Updated project code)
  const title = search
    ? `Search: ${search}`
    : collection || category || "All Collections";

<<<<<<< HEAD
  // Category selection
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
=======
  return (
    <main className="catalog-page section-pad container">

>>>>>>> e72afc6 (Updated project code)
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
<<<<<<< HEAD
            : category
            ? `Explore our beautiful ${category} collection.`
=======
>>>>>>> e72afc6 (Updated project code)
            : "Explore traditional, designer and embroidered dupattas."}
        </p>
      </div>

<<<<<<< HEAD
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
=======
      <div className="catalog-toolbar">

        <div className="category-filters">
          {[
            "",
            "Bridal Dupatta",
            "Bandhani",
            "Designer Dupatta",
            "Floral Dupatta",
            "White Embroidery",
            "Red Net Dupatta",
            "Party Wear"
          ].map(c => (
            <button
              className={category === c ? "active" : ""}
              key={c || "all"}
              onClick={() => setCategory(c)}
            >
              {c || "ALL"}
            </button>
          ))}
>>>>>>> e72afc6 (Updated project code)
        </div>

        <select
          value={sort}
<<<<<<< HEAD
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">
            Sort: Newest
          </option>

          <option value="low">
            Price: Low to High
          </option>

          <option value="high">
            Price: High to Low
          </option>
=======
          onChange={e => setSort(e.target.value)}
        >
          <option value="newest">Sort: Newest</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
>>>>>>> e72afc6 (Updated project code)
        </select>

      </div>

<<<<<<< HEAD
      {/* PRODUCTS */}
=======
>>>>>>> e72afc6 (Updated project code)
      {loading ? (
        <p className="notice">
          Loading collection...
        </p>
      ) : visible.length > 0 ? (

        <div className="product-grid">
<<<<<<< HEAD
          {visible.map((product) => (
=======
          {visible.map(product => (
>>>>>>> e72afc6 (Updated project code)
            <ProductCard
              key={product._id}
              product={product}
            />
          ))}
        </div>

      ) : (

        <div className="empty-state">
          <h2>No pieces found just yet</h2>

          <p>
            {collection === "Best Sellers"
              ? "Mark products as Featured in the admin panel to show them here."
<<<<<<< HEAD
              : category
              ? `No products found in ${category}. Try another collection.`
              : "Try another category or explore all collections."}
          </p>

          <button
            onClick={() => handleCategoryChange("")}
          >
            Explore All Collections
          </button>
=======
              : "Try another category or explore all collections."}
          </p>

          <Link to="/products">
            Explore All Collections
          </Link>
>>>>>>> e72afc6 (Updated project code)
        </div>

      )}

<<<<<<< HEAD
      {/* MORE COLLECTIONS */}
=======
>>>>>>> e72afc6 (Updated project code)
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

<<<<<<< HEAD
          <Link to="/collections">
=======
          <Link to="/products">
>>>>>>> e72afc6 (Updated project code)
            All Collections ↗
          </Link>
        </div>
      </section>

    </main>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> e72afc6 (Updated project code)
