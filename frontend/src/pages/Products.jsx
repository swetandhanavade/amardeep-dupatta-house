import "./Products.css";
import React, { useEffect, useMemo, useState } from "react";

import {
  useSearchParams,
  useParams,
  useNavigate,
  useLocation,
  Link,
} from "react-router-dom";

import {
  SlidersHorizontal,
  ArrowUpDown,
  ChevronDown,
  X,
} from "lucide-react";

import api from "../api";
import ProductCard from "../components/ProductCard";
import { useSiteConfig } from "../context/SiteConfigContext";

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
  getProductOccasions,
} from "../utils/productHelpers";

/* ---------------- CATEGORY CONFIG ---------------- */

const CATEGORIES = [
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
    "bandbandhi",
    "bandhani-dupatta",
    "bandbandhi-dupatta",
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

/* ---------------- NORMALIZE HELPERS ---------------- */

const normalizeSlug = (value = "") =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const normalizeFacet = (value = "") =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "");

const normalizeCollection = (value = "") =>
  String(value || "").trim().toLowerCase();

/* Convert a URL slug to the matching item in a filter list. */
const getFacetNameFromSlug = (slug = "", list = []) => {
  const normalized = normalizeSlug(slug);

  const found = list.find(
    (item) => normalizeSlug(item) === normalized
  );

  if (found) return found;

  return decodeURIComponent(slug)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

/* Convert category slug into category name. */
const getCategoryName = (slug = "") => {
  const normalized = normalizeSlug(slug);

  const found = Object.entries(categorySlugMap).find(
    ([, value]) => value === normalized
  );

  if (found) return found[0];

  if (normalized === "bandbandhi") {
    return "Bandhani";
  }

  return slug;
};

/* Match product categories with aliases. */
const matchesCategory = (
  productCategory,
  selectedCategory
) => {
  if (!selectedCategory) return true;

  const productSlug = normalizeSlug(productCategory);
  const selectedSlug = normalizeSlug(selectedCategory);

  const aliases = categoryAliases[selectedSlug] || [
    selectedSlug,
  ];

  return (
    aliases.includes(productSlug) ||
    (selectedSlug === "bandhani" &&
      productSlug === "bandbandhi")
  );
};

/* Match selected colours. */
const matchesSelectedColor = (product, selectedColors) => {
  if (!selectedColors.length) return true;

  const productColors = getProductColors(product).map(
    normalizeFacet
  );

  return selectedColors.some((color) =>
    productColors.includes(normalizeFacet(color))
  );
};

/* Convert colour slug into palette name. */
const getColorNameFromSlug = (slug = "") => {
  const normalized = normalizeSlug(slug);

  const matchingColor = COLOR_PALETTE.find(
    (color) => normalizeSlug(color.name) === normalized
  );

  if (matchingColor) return matchingColor.name;

  return decodeURIComponent(slug)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

/* ---------------- PRODUCTS PAGE ---------------- */

export default function Products() {
  const { categories: siteCategories, businessInfo } = useSiteConfig();
  const [params] = useSearchParams();

  const routeParams = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("featured");

  const [selectedPrices, setSelectedPrices] = useState([]);
  const [selectedFabrics, setSelectedFabrics] = useState([]);
  const [selectedCrafts, setSelectedCrafts] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedOccasions, setSelectedOccasions] = useState([]);

  const [openGroups, setOpenGroups] = useState({
    price: true,
    fabric: true,
    craft: true,
    color: true,
    occasion: true,
  });

  const [mobileFilterOpen, setMobileFilterOpen] =
    useState(false);

  const [mobileSortOpen, setMobileSortOpen] =
    useState(false);

  const search = params.get("search") || "";

  /* ---------------- READ CLEAN URL PARAMETERS ---------------- */

  const pathname = location.pathname;

  // /fabrics/banarasi OR /fabric/banarasi
  const fabricSlug = routeParams.fabric || "";

  const routeFabricName = fabricSlug
    ? getFacetNameFromSlug(fabricSlug, FABRICS)
    : "";

  // /collections/bridal-dupatta OR /category/bridal-dupatta
  const routeCategory =
    routeParams.category ||
    (pathname.startsWith("/category/")
      ? pathname.split("/").filter(Boolean).pop()
      : "");

  const urlCategory = routeCategory
    ? getCategoryName(routeCategory)
    : params.get("category") || "";

  // /colors/royal-maroon
  const colorRouteSlug = routeParams.color || "";

  const routeColorName = colorRouteSlug
    ? getColorNameFromSlug(colorRouteSlug)
    : "";

  // /occasions/festive
  const occasionSlug = routeParams.occasion || "";

  const routeOccasionName = occasionSlug
    ? getFacetNameFromSlug(occasionSlug, OCCASIONS)
    : "";

  // /craft/zari-work
  const craftSlug = routeParams.craft || "";

  const routeCraftName = craftSlug
    ? getFacetNameFromSlug(craftSlug, CRAFTS)
    : "";

  // /new-arrivals OR /best-sellers
  const urlCollection =
    params.get("collection") ||
    (pathname === "/new-arrivals"
      ? "New Arrivals"
      : pathname === "/best-sellers"
      ? "Best Sellers"
      : "");

  const selectedCollection =
    normalizeCollection(urlCollection);

  const dynamicCategoryList = useMemo(() => {
    if (siteCategories && siteCategories.length > 0) {
      return ["", ...siteCategories.map((c) => c.name)];
    }
    return CATEGORIES;
  }, [siteCategories]);

  const resolvedUrlCategory = useMemo(() => {
    if (!urlCategory) return "";
    if (siteCategories && siteCategories.length > 0) {
      const slugNorm = normalizeSlug(urlCategory);
      const match = siteCategories.find(
        (c) => normalizeSlug(c.slug) === slugNorm || normalizeSlug(c.name) === slugNorm
      );
      if (match) return match.name;
    }
    return urlCategory;
  }, [urlCategory, siteCategories]);

  useEffect(() => {
    document.body.classList.add("has-mobile-plp-bar");

    return () => {
      document.body.classList.remove("has-mobile-plp-bar");
    };
  }, []);

  /* ---------------- SET FILTERS FROM URL ---------------- */

  useEffect(() => {
    setCategory(resolvedUrlCategory);

    const queryFabric = params.get("fabric");
    const activeFabric = routeFabricName || queryFabric;

    setSelectedFabrics(
      activeFabric ? [activeFabric] : []
    );

    const queryColor = params.get("color");
    const activeColor = routeColorName || queryColor;

    setSelectedColors(
      activeColor ? [activeColor] : []
    );

    const queryOccasion = params.get("occasion");
    const activeOccasion =
      routeOccasionName || queryOccasion;

    setSelectedOccasions(
      activeOccasion ? [activeOccasion] : []
    );

    const queryCraft = params.get("craft");
    const activeCraft = routeCraftName || queryCraft;

    setSelectedCrafts(
      activeCraft ? [activeCraft] : []
    );

    const priceParam = params.get("price");

    setSelectedPrices(
      priceParam ? [priceParam] : []
    );
  }, [
    resolvedUrlCategory,
    routeFabricName,
    routeColorName,
    routeOccasionName,
    routeCraftName,
    params,
  ]);

  /* ---------------- FETCH PRODUCTS ---------------- */

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      setLoading(true);

      const query = {};

      if (search) {
        query.search = search;
      }

      if (selectedCollection === "new arrivals") {
        query.collection = "New Arrivals";
      } else if (selectedCollection === "best sellers") {
        query.collection = "Best Sellers";
      }

      try {
        const response = await api.get("/products", {
          params: query,
        });

        if (!isMounted) return;

        const data = response.data;

        const fetched = Array.isArray(data)
          ? data
          : data?.products || data?.data || [];

        setProducts(
          fetched.length > 0 ||
            search ||
            selectedCollection
            ? fetched
            : FALLBACK_PRODUCTS || []
        );
      } catch (error) {
        console.error("Products loading error:", error);

        if (isMounted) {
          setProducts(
            search || selectedCollection
              ? []
              : FALLBACK_PRODUCTS || []
          );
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
  }, [search, selectedCollection]);

  /* ---------------- FILTER HELPERS ---------------- */

  const toggleItem = (setter, value) => {
    setter((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  };

  const toggleGroup = (key) => {
    setOpenGroups((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  /* ---------------- CATEGORY NAVIGATION ---------------- */

  const handleCategoryPillClick = (nextCategory) => {
    setCategory(nextCategory);

    const nextParams = new URLSearchParams(params);

    if (nextCategory) {
      nextParams.set("category", nextCategory);
    } else {
      nextParams.delete("category");
    }

    const queryString = nextParams.toString();

    navigate(
      queryString ? `/products?${queryString}` : "/products"
    );
  };

  /* ---------------- CLEAR FILTERS ---------------- */

  const clearAllFilters = () => {
    setCategory("");
    setSelectedPrices([]);
    setSelectedFabrics([]);
    setSelectedCrafts([]);
    setSelectedColors([]);
    setSelectedOccasions([]);

    navigate("/products");
  };

  /* ---------------- FILTER PRODUCTS ---------------- */

  const visibleProducts = useMemo(() => {
    const filtered = products
      .filter((product) => product.isActive !== false)

      // Collection filter
      .filter((product) => {
        if (!selectedCollection) return true;

        return (
          normalizeCollection(product.collection) ===
          selectedCollection
        );
      })

      // Category filter
      .filter((product) =>
        matchesCategory(product.category, category)
      )

      // Price filter
      .filter((product) => {
        if (!selectedPrices.length) return true;

        const price =
          getProductDisplayPricing(product).price;

        return selectedPrices.some((rangeId) => {
          const range = PRICE_RANGES.find(
            (item) => item.id === rangeId
          );

          return range
            ? price >= range.min && price <= range.max
            : true;
        });
      })

      // Fabric filter
      .filter((product) => {
        if (!selectedFabrics.length) return true;

        const productFabrics = getProductFabrics(
          product
        ).map(normalizeFacet);

        return selectedFabrics.some((fabric) =>
          productFabrics.includes(normalizeFacet(fabric))
        );
      })

      // Craft filter
      .filter((product) => {
        if (!selectedCrafts.length) return true;

        const productCrafts = getProductCrafts(
          product
        ).map(normalizeFacet);

        return selectedCrafts.some((craft) =>
          productCrafts.includes(normalizeFacet(craft))
        );
      })

      // Colour filter
      .filter((product) =>
        matchesSelectedColor(product, selectedColors)
      )

      // Occasion filter
      .filter((product) => {
        if (!selectedOccasions.length) return true;

        const productOccasions = getProductOccasions(
          product
        ).map(normalizeFacet);

        return selectedOccasions.some((occasion) =>
          productOccasions.includes(
            normalizeFacet(occasion)
          )
        );
      });

    // Sorting
    return [...filtered].sort((a, b) => {
      const priceA = getProductDisplayPricing(a).price;
      const priceB = getProductDisplayPricing(b).price;

      if (sort === "low") {
        return priceA - priceB;
      }

      if (sort === "high") {
        return priceB - priceA;
      }

      if (sort === "featured") {
        const featuredDifference =
          (b.featured ? 1 : 0) -
          (a.featured ? 1 : 0);

        if (featuredDifference !== 0) {
          return featuredDifference;
        }
      }

      return (
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
      );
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
    sort,
  ]);

  /* ---------------- ACTIVE FILTER COUNT ---------------- */

  const activeFilterCount =
    selectedPrices.length +
    selectedFabrics.length +
    selectedCrafts.length +
    selectedColors.length +
    selectedOccasions.length +
    (category ? 1 : 0);

  /* ---------------- PAGE TITLE ---------------- */

  const pageTitle = search
    ? `Search: "${search}"`
    : selectedCollection === "new arrivals"
    ? "New Arrivals"
    : selectedCollection === "best sellers"
    ? "Best Sellers"
    : selectedColors.length === 1
    ? `${selectedColors[0]} Dupattas`
    : selectedFabrics.length === 1
    ? `${selectedFabrics[0]} Dupattas`
    : selectedOccasions.length === 1
    ? `${selectedOccasions[0]} Collection`
    : selectedCrafts.length === 1
    ? `${selectedCrafts[0]} Collection`
    : category || "All Dupatta Collections";

  /* ---------------- FILTER SECTIONS ---------------- */

  const renderFilterSections = () => (
    <>
      {/* PRICE RANGE */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${
            openGroups.price ? "open" : ""
          }`}
          onClick={() => toggleGroup("price")}
        >
          <span>Price Range (₹)</span>
          <ChevronDown size={16} />
        </button>

        {openGroups.price && (
          <div className="filter-options">
            {PRICE_RANGES.map((range) => (
              <label
                key={range.id}
                className="filter-checkbox"
              >
                <input
                  type="checkbox"
                  checked={selectedPrices.includes(range.id)}
                  onChange={() =>
                    toggleItem(setSelectedPrices, range.id)
                  }
                />

                <span>{range.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* FABRIC */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${
            openGroups.fabric ? "open" : ""
          }`}
          onClick={() => toggleGroup("fabric")}
        >
          <span>Fabric</span>
          <ChevronDown size={16} />
        </button>

        {openGroups.fabric && (
          <div className="filter-options">
            {FABRICS.map((fabric) => (
              <label
                key={fabric}
                className="filter-checkbox"
              >
                <input
                  type="checkbox"
                  checked={selectedFabrics.includes(fabric)}
                  onChange={() =>
                    toggleItem(setSelectedFabrics, fabric)
                  }
                />

                <span>{fabric}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* CRAFT */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${
            openGroups.craft ? "open" : ""
          }`}
          onClick={() => toggleGroup("craft")}
        >
          <span>Work / Craft</span>
          <ChevronDown size={16} />
        </button>

        {openGroups.craft && (
          <div className="filter-options">
            {CRAFTS.map((craft) => (
              <label
                key={craft}
                className="filter-checkbox"
              >
                <input
                  type="checkbox"
                  checked={selectedCrafts.includes(craft)}
                  onChange={() =>
                    toggleItem(setSelectedCrafts, craft)
                  }
                />

                <span>{craft}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* COLOUR */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${
            openGroups.color ? "open" : ""
          }`}
          onClick={() => toggleGroup("color")}
        >
          <span>Colour</span>
          <ChevronDown size={16} />
        </button>

        {openGroups.color && (
          <div className="filter-options">
            {COLOR_PALETTE.map((swatch) => (
              <label
                key={swatch.name}
                className="filter-checkbox"
              >
                <input
                  type="checkbox"
                  checked={selectedColors.includes(
                    swatch.name
                  )}
                  onChange={() =>
                    toggleItem(
                      setSelectedColors,
                      swatch.name
                    )
                  }
                />

                <span
                  className="filter-color-dot"
                  style={{
                    background: swatch.hex,
                    border: swatch.border
                      ? `1px solid ${swatch.border}`
                      : "1px solid rgba(0,0,0,0.12)",
                  }}
                />

                <span>{swatch.name}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* OCCASION */}
      <div className="filter-group">
        <button
          type="button"
          className={`filter-group-trigger ${
            openGroups.occasion ? "open" : ""
          }`}
          onClick={() => toggleGroup("occasion")}
        >
          <span>Occasion</span>
          <ChevronDown size={16} />
        </button>

        {openGroups.occasion && (
          <div className="filter-options">
            {OCCASIONS.map((occasion) => (
              <label
                key={occasion}
                className="filter-checkbox"
              >
                <input
                  type="checkbox"
                  checked={selectedOccasions.includes(
                    occasion
                  )}
                  onChange={() =>
                    toggleItem(
                      setSelectedOccasions,
                      occasion
                    )
                  }
                />

                <span>{occasion}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </>
  );

  /* ---------------- PAGE UI ---------------- */

  return (
    <main>
      {/* COLLECTION HEADER */}
      <section className="plp-header-band">
        <div className="container">
          <div className="plp-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/collections">Collections</Link>

            {selectedColors.length > 0 && (
              <>
                <span>/</span>
                <span>{selectedColors[0]}</span>
              </>
            )}

            {selectedFabrics.length > 0 && (
              <>
                <span>/</span>
                <span>{selectedFabrics[0]}</span>
              </>
            )}

            {category && (
              <>
                <span>/</span>
                <span>{category}</span>
              </>
            )}
          </div>

          <h1>{pageTitle}</h1>

          <p>
            Handpicked Indian dupattas crafted in fine silks,
            Banarasi zari, Bandhani, organza, and festive
            weaves. Free Pan-India shipping above ₹
            {Number(businessInfo.freeShippingThreshold ?? 999)}.
          </p>
        </div>
      </section>

      <div className="container plp-shell">
        {/* CATEGORY PILLS */}
        <div className="plp-category-pills">
          {dynamicCategoryList.map((item) => {
            const active =
              normalizeSlug(category) === normalizeSlug(item);

            return (
              <button
                type="button"
                key={item || "all"}
                className={`plp-cat-pill ${
                  active ? "active" : ""
                }`}
                onClick={() =>
                  handleCategoryPillClick(item)
                }
              >
                {item || "All Categories"}
              </button>
            );
          })}
        </div>

        <div className="plp-layout">
          {/* FILTER SIDEBAR */}
          <aside
            className="plp-sidebar"
            aria-label="Filter Products"
          >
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

          {/* PRODUCT CATALOG */}
          <div>
            <div className="plp-toolbar">
              <p className="plp-count">
                Showing{" "}
                <strong>{visibleProducts.length}</strong>{" "}
                {visibleProducts.length === 1
                  ? "piece"
                  : "pieces"}
              </p>

              <div className="plp-sort-wrap">
                <label htmlFor="plp-sort-select">
                  Sort by:
                </label>

                <select
                  id="plp-sort-select"
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value)
                  }
                >
                  <option value="featured">Featured</option>
                  <option value="low">
                    Price: Low to High
                  </option>
                  <option value="high">
                    Price: High to Low
                  </option>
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
                    onClick={() => {
                      setCategory("");

                      const nextParams =
                        new URLSearchParams(params);

                      nextParams.delete("category");

                      navigate(
                        nextParams.toString()
                          ? `/products?${nextParams}`
                          : "/products"
                      );
                    }}
                  >
                    Category: {category} <X size={13} />
                  </button>
                )}

                {selectedPrices.map((id) => {
                  const label =
                    PRICE_RANGES.find(
                      (range) => range.id === id
                    )?.label || id;

                  return (
                    <button
                      type="button"
                      key={id}
                      className="filter-chip"
                      onClick={() =>
                        toggleItem(setSelectedPrices, id)
                      }
                    >
                      {label} <X size={13} />
                    </button>
                  );
                })}

                {selectedFabrics.map((fabric) => (
                  <button
                    type="button"
                    key={fabric}
                    className="filter-chip"
                    onClick={() =>
                      toggleItem(setSelectedFabrics, fabric)
                    }
                  >
                    Fabric: {fabric} <X size={13} />
                  </button>
                ))}

                {selectedCrafts.map((craft) => (
                  <button
                    type="button"
                    key={craft}
                    className="filter-chip"
                    onClick={() =>
                      toggleItem(setSelectedCrafts, craft)
                    }
                  >
                    Craft: {craft} <X size={13} />
                  </button>
                ))}

                {selectedColors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    className="filter-chip"
                    onClick={() =>
                      toggleItem(setSelectedColors, color)
                    }
                  >
                    Colour: {color} <X size={13} />
                  </button>
                ))}

                {selectedOccasions.map((occasion) => (
                  <button
                    type="button"
                    key={occasion}
                    className="filter-chip"
                    onClick={() =>
                      toggleItem(
                        setSelectedOccasions,
                        occasion
                      )
                    }
                  >
                    Occasion: {occasion} <X size={13} />
                  </button>
                ))}
              </div>
            )}

            {/* PRODUCTS */}
            {loading ? (
              <p className="notice">
                Loading our dupatta collection...
              </p>
            ) : visibleProducts.length > 0 ? (
              <div className="plp-grid">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={
                      product._id ||
                      product.slug ||
                      product.name
                    }
                    product={product}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>No matching dupattas found</h2>

                <p>
                  We could not find products matching this
                  collection or your selected filters. Try
                  another collection or clear the filters to
                  explore our full collection.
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

      {/* MOBILE STICKY FILTER / SORT BAR */}
      <div className="mobile-plp-sticky-bar">
        <button
          type="button"
          className="mobile-plp-sticky-btn"
          onClick={() => setMobileFilterOpen(true)}
        >
          <SlidersHorizontal size={16} />
          Filter{" "}
          {activeFilterCount > 0
            ? `(${activeFilterCount})`
            : ""}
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
            onClick={(event) => event.stopPropagation()}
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
            onClick={(event) => event.stopPropagation()}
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
                ["newest", "Newest"],
              ].map(([value, label]) => (
                <label
                  key={value}
                  className="filter-checkbox"
                  style={{
                    padding: "12px 0",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <input
                    type="radio"
                    name="mobile-sort"
                    checked={sort === value}
                    onChange={() => {
                      setSort(value);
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