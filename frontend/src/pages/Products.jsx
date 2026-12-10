import "./Products.css";
import React, { useEffect, useMemo, useState } from "react";
import {
  useSearchParams,
  useParams,
  useNavigate,
  useLocation,
  Link
} from "react-router-dom";
import {
  SlidersHorizontal,
  ArrowUpDown,
  ChevronDown,
  X
} from "lucide-react";

import api from "../api";
import ProductCard from "../components/ProductCard";
import {
  COLOR_PALETTE,
  CRAFTS,
  FABRICS,
  FALLBACK_PRODUCTS,
  OCCASIONS,
  PRICE_RANGES,
  getProductColors,
  getProductCrafts,
  getProductDisplayPricing,
  getProductFabrics,
  getProductOccasions
} from "../utils/productHelpers";

const CATEGORIES = [
  "",
  "Bridal Dupatta",
  "Bandhani",
  "Designer Dupatta",
  "Floral Dupatta",
  "White Embroidery",
  "Red Net Dupatta",
  "Party Wear"
];

const categorySlugMap = {
  "Bridal Dupatta": "bridal-dupatta",
  Bandhani: "bandhani",
  "Designer Dupatta": "designer-dupatta",
  "Floral Dupatta": "floral-dupatta",
  "White Embroidery": "white-embroidery",
  "Red Net Dupatta": "red-net-dupatta",
  "Party Wear": "party-wear"
};

const categoryAliases = {
  "bridal-dupatta": ["bridal-dupatta", "bridal", "bridal-dupattas", "bridal-collection"],
  bandhani: ["bandhani", "bandhani-dupatta"],
  "designer-dupatta": ["designer-dupatta", "designer", "designer-dupattas"],
  "floral-dupatta": ["floral-dupatta", "floral", "floral-dupattas"],
  "white-embroidery": ["white-embroidery", "white-embroidered-dupatta", "white-dupatta"],
  "red-net-dupatta": ["red-net-dupatta", "red-net", "red-dupatta"],
  "party-wear": ["party-wear", "partywear", "party-dupatta"]
};

const normalizeSlug = (value = "") =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const normalizeCollection = (value = "") =>
  String(value || "").trim().toLowerCase();

const getCategoryName = (slug = "") => {
  const normalized = normalizeSlug(slug);
  const found = Object.entries(categorySlugMap).find(
    ([, value]) => value === normalized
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
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("featured");

  // Multi-facet filter states
  const [selectedPrices, setSelectedPrices] = useState([]);
  const [selectedFabrics, setSelectedFabrics] = useState([]);
  const [selectedCrafts, setSelectedCrafts] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedOccasions, setSelectedOccasions] = useState([]);

  // Collapsible sidebar group states
  const [openGroups, setOpenGroups] = useState({
    price: true,
    fabric: true,
    craft: true,
    color: true,
    occasion: true
  });

  // Mobile bottom sheets
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [mobileSortOpen, setMobileSortOpen] = useState(false);

  const search = params.get("search") || "";
  const urlCollection =
    params.get("collection") ||
    (location.pathname === "/new-arrivals"
      ? "New Arrivals"
      : location.pathname === "/best-sellers"
      ? "Best Sellers"
      : "");

  const selectedCollection = normalizeCollection(urlCollection);

  const urlCategory = routeCategory
    ? getCategoryName(routeCategory)
    : params.get("category") || "";

  // Add body class so footer clears fixed mobile filter/sort bar
  useEffect(() => {
    document.body.classList.add("has-mobile-plp-bar");
    return () => {
      document.body.classList.remove("has-mobile-plp-bar");
    };
  }, []);

  // Sync URL query filters when navigating from Mega-menu or Homepage swatches
  useEffect(() => {
    setCategory(urlCategory);

    const fabricParam = params.get("fabric");
    setSelectedFabrics(fabricParam ? [fabricParam] : []);

    const colorParam = params.get("color");
    setSelectedColors(colorParam ? [colorParam] : []);

    const occasionParam = params.get("occasion");
    setSelectedOccasions(occasionParam ? [occasionParam] : []);

    const craftParam = params.get("craft");
    setSelectedCrafts(craftParam ? [craftParam] : []);

    const priceParam = params.get("price");
    setSelectedPrices(priceParam ? [priceParam] : []);
  }, [urlCategory, params]);

  // Fetch products from API
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const query = {};
    if (search) query.search = search;
    if (selectedCollection === "new arrivals") query.collection = "New Arrivals";
    else if (selectedCollection === "best sellers") query.collection = "Best Sellers";

    api
      .get("/products", { params: query })
      .then((res) => {
        if (!isMounted) return;
        const fetched = res.data?.products || [];
        setProducts(
          fetched.length > 0 || search || selectedCollection
            ? fetched
            : FALLBACK_PRODUCTS
        );
      })
      .catch(() => {
        if (isMounted) setProducts(FALLBACK_PRODUCTS);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [search, selectedCollection]);

  const toggleItem = (setter, value) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCategoryPillClick = (nextCat) => {
    setCategory(nextCat);
    const nextParams = new URLSearchParams(params);
    if (nextCat) nextParams.set("category", nextCat);
    else nextParams.delete("category");
    const qs = nextParams.toString();
    navigate(qs ? `/products?${qs}` : "/products", { replace: true });
  };

  const clearAllFilters = () => {
    setCategory("");
    setSelectedPrices([]);
    setSelectedFabrics([]);
    setSelectedCrafts([]);
    setSelectedColors([]);
    setSelectedOccasions([]);
    if (location.search || routeCategory) {
      navigate("/products");
    }
  };

  const visibleProducts = useMemo(() => {
    const filtered = products
      .filter((p) => p.isActive !== false)
      .filter((p) => {
        if (!selectedCollection) return true;
        return normalizeCollection(p.collection) === selectedCollection;
      })
      .filter((p) => matchesCategory(p.category, category))
      .filter((p) => {
        if (selectedPrices.length === 0) return true;
        const price = getProductDisplayPricing(p).price;
        return selectedPrices.some((rangeId) => {
          const range = PRICE_RANGES.find((r) => r.id === rangeId);
          return range ? price >= range.min && price <= range.max : true;
        });
      })
      .filter((p) => {
        if (selectedFabrics.length === 0) return true;
        const pFabrics = getProductFabrics(p);
        return selectedFabrics.some((f) => pFabrics.includes(f));
      })
      .filter((p) => {
        if (selectedCrafts.length === 0) return true;
        const pCrafts = getProductCrafts(p);
        return selectedCrafts.some((c) => pCrafts.includes(c));
      })
      .filter((p) => {
        if (selectedColors.length === 0) return true;
        const pColors = getProductColors(p);
        return selectedColors.some((col) => pColors.includes(col));
      })
      .filter((p) => {
        if (selectedOccasions.length === 0) return true;
        const pOcc = getProductOccasions(p);
        return selectedOccasions.some((occ) => pOcc.includes(occ));
      });

    return [...filtered].sort((a, b) => {
      const priceA = getProductDisplayPricing(a).price;
      const priceB = getProductDisplayPricing(b).price;
      if (sort === "low") return priceA - priceB;
      if (sort === "high") return priceB - priceA;
      if (sort === "featured") {
        const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        if (featDiff !== 0) return featDiff;
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [
    products,
    selectedCollection,
    category,
    selectedPrices,
    selectedFabrics,
    selectedCrafts,
    selectedColors,
    selectedOccasions,
    sort
  ]);

  const activeFilterCount =
    selectedPrices.length +
    selectedFabrics.length +
    selectedCrafts.length +
    selectedColors.length +
    selectedOccasions.length +
    (category ? 1 : 0);

  const pageTitle = search
    ? `Search: "${search}"`
    : selectedCollection === "new arrivals"
    ? "New Arrivals"
    : selectedCollection === "best sellers"
    ? "Best Sellers"
    : selectedFabrics.length === 1
    ? `${selectedFabrics[0]} Dupattas`
    : selectedOccasions.length === 1
    ? `${selectedOccasions[0]} Collection`
    : selectedColors.length === 1
    ? `${selectedColors[0]} Dupattas`
    : category || "All Dupatta Collections";

  const renderFilterSections = () => (
    <>
      {/* Price Range */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${openGroups.price ? "open" : ""}`}
          onClick={() => toggleGroup("price")}
        >
          <span>Price Range (₹)</span>
          <ChevronDown size={16} />
        </button>
        {openGroups.price && (
          <div className="filter-options">
            {PRICE_RANGES.map((range) => (
              <label key={range.id} className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={selectedPrices.includes(range.id)}
                  onChange={() => toggleItem(setSelectedPrices, range.id)}
                />
                <span>{range.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Fabric */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${openGroups.fabric ? "open" : ""}`}
          onClick={() => toggleGroup("fabric")}
        >
          <span>Fabric</span>
          <ChevronDown size={16} />
        </button>
        {openGroups.fabric && (
          <div className="filter-options">
            {FABRICS.map((fabric) => (
              <label key={fabric} className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={selectedFabrics.includes(fabric)}
                  onChange={() => toggleItem(setSelectedFabrics, fabric)}
                />
                <span>{fabric}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Work / Craft */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${openGroups.craft ? "open" : ""}`}
          onClick={() => toggleGroup("craft")}
        >
          <span>Work / Craft</span>
          <ChevronDown size={16} />
        </button>
        {openGroups.craft && (
          <div className="filter-options">
            {CRAFTS.map((craft) => (
              <label key={craft} className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={selectedCrafts.includes(craft)}
                  onChange={() => toggleItem(setSelectedCrafts, craft)}
                />
                <span>{craft}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Color */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${openGroups.color ? "open" : ""}`}
          onClick={() => toggleGroup("color")}
        >
          <span>Colour</span>
          <ChevronDown size={16} />
        </button>
        {openGroups.color && (
          <div className="filter-options">
            {COLOR_PALETTE.map((swatch) => (
              <label key={swatch.name} className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={selectedColors.includes(swatch.name)}
                  onChange={() => toggleItem(setSelectedColors, swatch.name)}
                />
                <span
                  className="filter-color-dot"
                  style={{
                    background: swatch.hex,
                    border: swatch.border
                      ? `1px solid ${swatch.border}`
                      : "1px solid rgba(0,0,0,0.12)"
                  }}
                />
                <span>{swatch.name}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Occasion */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${openGroups.occasion ? "open" : ""}`}
          onClick={() => toggleGroup("occasion")}
        >
          <span>Occasion</span>
          <ChevronDown size={16} />
        </button>
        {openGroups.occasion && (
          <div className="filter-options">
            {OCCASIONS.map((occ) => (
              <label key={occ} className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={selectedOccasions.includes(occ)}
                  onChange={() => toggleItem(setSelectedOccasions, occ)}
                />
                <span>{occ}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </>
  );

  return (
    <main>
      {/* COLLECTION HEADER BANNER */}
      <section className="plp-header-band">
        <div className="container">
          <div className="plp-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Collections</span>
            {category && (
              <>
                <span>/</span>
                <span>{category}</span>
              </>
            )}
          </div>
          <h1>{pageTitle}</h1>
          <p>
            Handpicked Indian dupattas crafted in fine silks, Banarasi zari,
            Bandhani, organza, and festive weaves. Free Pan-India shipping above ₹999.
          </p>
        </div>
      </section>

      <div className="container plp-shell">
        {/* CATEGORY QUICK PILLS */}
        <div className="plp-category-pills">
          {CATEGORIES.map((c) => {
            const active = normalizeSlug(category) === normalizeSlug(c);
            return (
              <button
                type="button"
                key={c || "all"}
                className={`plp-cat-pill ${active ? "active" : ""}`}
                onClick={() => handleCategoryPillClick(c)}
              >
                {c || "All Categories"}
              </button>
            );
          })}
        </div>

        <div className="plp-layout">
          {/* LEFT COLLAPSIBLE FILTER SIDEBAR */}
          <aside className="plp-sidebar" aria-label="Filter Products">
            <div className="plp-sidebar-head">
              <h2>
                <SlidersHorizontal size={17} />
                Filters
              </h2>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  className="plp-clear-btn"
                  onClick={clearAllFilters}
                >
                  Clear All
                </button>
              )}
            </div>

            {renderFilterSections()}
          </aside>

          {/* MAIN CATALOG */}
          <div>
            <div className="plp-toolbar">
              <p className="plp-count">
                Showing <strong>{visibleProducts.length}</strong>{" "}
                {visibleProducts.length === 1 ? "piece" : "pieces"}
              </p>

              <div className="plp-sort-wrap">
                <label htmlFor="plp-sort-select">Sort by:</label>
                <select
                  id="plp-sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="featured">Featured</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>

            {/* ACTIVE FILTER CHIPS */}
            {activeFilterCount > 0 && (
              <div className="active-filter-chips">
                {category && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => setCategory("")}
                  >
                    Category: {category} <X size={13} />
                  </button>
                )}
                {selectedPrices.map((id) => {
                  const lbl = PRICE_RANGES.find((r) => r.id === id)?.label || id;
                  return (
                    <button
                      type="button"
                      key={id}
                      className="filter-chip"
                      onClick={() => toggleItem(setSelectedPrices, id)}
                    >
                      {lbl} <X size={13} />
                    </button>
                  );
                })}
                {selectedFabrics.map((f) => (
                  <button
                    type="button"
                    key={f}
                    className="filter-chip"
                    onClick={() => toggleItem(setSelectedFabrics, f)}
                  >
                    Fabric: {f} <X size={13} />
                  </button>
                ))}
                {selectedCrafts.map((c) => (
                  <button
                    type="button"
                    key={c}
                    className="filter-chip"
                    onClick={() => toggleItem(setSelectedCrafts, c)}
                  >
                    Craft: {c} <X size={13} />
                  </button>
                ))}
                {selectedColors.map((col) => (
                  <button
                    type="button"
                    key={col}
                    className="filter-chip"
                    onClick={() => toggleItem(setSelectedColors, col)}
                  >
                    Colour: {col} <X size={13} />
                  </button>
                ))}
                {selectedOccasions.map((occ) => (
                  <button
                    type="button"
                    key={occ}
                    className="filter-chip"
                    onClick={() => toggleItem(setSelectedOccasions, occ)}
                  >
                    Occasion: {occ} <X size={13} />
                  </button>
                ))}
              </div>
            )}

            {loading ? (
              <p className="notice">Loading our dupatta collection...</p>
            ) : visibleProducts.length > 0 ? (
              <div className="plp-grid">
                {visibleProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>No matching dupattas found</h2>
                <p>
                  Try clearing one or more filters to explore our full range of
                  Banarasi, Bandhani, and Bridal dupattas.
                </p>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={clearAllFilters}
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM FILTER / SORT BAR */}
      <div className="mobile-plp-sticky-bar">
        <button
          type="button"
          className="mobile-plp-sticky-btn"
          onClick={() => setMobileFilterOpen(true)}
        >
          <SlidersHorizontal size={16} />
          Filter {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
        </button>
        <button
          type="button"
          className="mobile-plp-sticky-btn"
          onClick={() => setMobileSortOpen(true)}
        >
          <ArrowUpDown size={16} />
          Sort
        </button>
      </div>

      {/* MOBILE FILTER DRAWER */}
      {mobileFilterOpen && (
        <div
          className="mobile-filter-modal"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="mobile-filter-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-filter-sheet-head">
              <h3>Filter Dupattas</h3>
              <button
                type="button"
                className="header-icon-btn"
                onClick={() => setMobileFilterOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="mobile-filter-sheet-body">
              {renderFilterSections()}
            </div>
            <div className="mobile-filter-sheet-foot">
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => {
                  clearAllFilters();
                  setMobileFilterOpen(false);
                }}
              >
                Clear All
              </button>
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => setMobileFilterOpen(false)}
              >
                Show {visibleProducts.length} Results
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE SORT SHEET */}
      {mobileSortOpen && (
        <div
          className="mobile-filter-modal"
          onClick={() => setMobileSortOpen(false)}
        >
          <div
            className="mobile-filter-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-filter-sheet-head">
              <h3>Sort By</h3>
              <button
                type="button"
                className="header-icon-btn"
                onClick={() => setMobileSortOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="mobile-filter-sheet-body">
              {[
                ["featured", "Featured"],
                ["low", "Price: Low to High"],
                ["high", "Price: High to Low"],
                ["newest", "Newest"]
              ].map(([val, label]) => (
                <label
                  key={val}
                  className="filter-checkbox"
                  style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}
                >
                  <input
                    type="radio"
                    name="mobile-sort"
                    checked={sort === val}
                    onChange={() => {
                      setSort(val);
                      setMobileSortOpen(false);
                    }}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
