import "./Products.css";
import React, { useEffect, useMemo, useState } from "react";

import {
  useSearchParams,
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
import {
  buildProductFilterUrl,
  normalizeProductFilterUrl
} from "../utils/productUrls";

/* ---------------- CATEGORY CONFIG ---------------- */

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

const parseProductPathFilters = (pathname) => {
  const filters = {
    category: [],
    colors: [],
    fabrics: [],
    crafts: [],
    occasions: [],
    prices: [],
    collections: []
  };
  const segments = pathname.split("/").filter(Boolean);

  if (segments[0] === "products") {
    const segmentFields = {
      categories: "category",
      colors: "colors",
      fabrics: "fabrics",
      crafts: "crafts",
      occasions: "occasions",
      prices: "prices",
      collections: "collections"
    };

    for (let index = 1; index + 1 < segments.length; index += 2) {
      const field = segmentFields[segments[index]];
      if (field) filters[field].push(segments[index + 1]);
    }

    return filters;
  }

  const [route, value] = segments;
  if (!value) {
    if (route === "new-arrivals") filters.collections.push("New Arrivals");
    if (route === "best-sellers") filters.collections.push("Best Sellers");
    return filters;
  }

  const routeFields = {
    category: "category",
    color: "colors",
    colors: "colors",
    fabric: "fabrics",
    fabrics: "fabrics",
    craft: "crafts",
    crafts: "crafts",
    occasion: "occasions",
    occasions: "occasions",
    price: "prices",
    prices: "prices"
  };
  const field = route === "collections" ? "category" : routeFields[route];
  if (field) filters[field].push(value);

  return filters;
};

/* ---------------- PRODUCTS PAGE ---------------- */

export default function Products() {
  const { categories: siteCategories, businessInfo } = useSiteConfig();
  const [params] = useSearchParams();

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
    price: false,
    fabric: false,
    craft: false,
    color: false,
    occasion: false,
  });

  const [mobileFilterOpen, setMobileFilterOpen] =
    useState(false);

  const [mobileSortOpen, setMobileSortOpen] =
    useState(false);

  const search = params.get("search") || "";

  /* ---------------- READ CLEAN URL PARAMETERS ---------------- */

  const pathname = location.pathname;
  const pathFilters = useMemo(
    () => parseProductPathFilters(pathname),
    [pathname]
  );
  const urlCategory = pathFilters.category.length
    ? getCategoryName(pathFilters.category[0])
    : params.get("category") || "";
  const urlCollection = pathFilters.collections.length
    ? getFacetNameFromSlug(pathFilters.collections[0], [
        "New Arrivals",
        "Best Sellers"
      ])
    : params.get("collection") || "";

  const selectedCollection =
    normalizeCollection(urlCollection);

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

  useEffect(() => {
    const currentUrl = `${location.pathname}${location.search}`;
    const cleanUrl = normalizeProductFilterUrl(currentUrl);
    if (cleanUrl !== currentUrl) {
      navigate(cleanUrl, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  /* ---------------- SET FILTERS FROM URL ---------------- */

  useEffect(() => {
    setCategory(resolvedUrlCategory);

    setSelectedFabrics(
      pathFilters.fabrics.length
        ? pathFilters.fabrics.map((slug) =>
            getFacetNameFromSlug(slug, FABRICS)
          )
        : params.getAll("fabric")
    );
    setSelectedColors(
      pathFilters.colors.length
        ? pathFilters.colors.map(getColorNameFromSlug)
        : params.getAll("color")
    );
    setSelectedOccasions(
      pathFilters.occasions.length
        ? pathFilters.occasions.map((slug) =>
            getFacetNameFromSlug(slug, OCCASIONS)
          )
        : params.getAll("occasion")
    );
    setSelectedCrafts(
      pathFilters.crafts.length
        ? pathFilters.crafts.map((slug) =>
            getFacetNameFromSlug(slug, CRAFTS)
          )
        : params.getAll("craft")
    );
    setSelectedPrices(
      pathFilters.prices.length
        ? pathFilters.prices
        : params.getAll("price")
    );
  }, [resolvedUrlCategory, pathFilters, params]);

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

  const toggleGroup = (key) => {
    setOpenGroups((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const currentFilterUrlState = {
    category,
    colors: selectedColors,
    fabrics: selectedFabrics,
    crafts: selectedCrafts,
    occasions: selectedOccasions,
    prices: selectedPrices,
    collection: selectedCollection,
    search
  };

  const getFilterUrl = (field, currentValues, value) => {
    const nextValues = currentValues.includes(value)
      ? currentValues.filter((item) => item !== value)
      : [...currentValues, value];

    return buildProductFilterUrl({
      ...currentFilterUrlState,
      [field]: nextValues
    });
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
              <Link
                key={range.id}
                to={getFilterUrl("prices", selectedPrices, range.id)}
                className={`filter-checkbox ${
                  selectedPrices.includes(range.id) ? "selected" : ""
                }`}
                aria-current={
                  selectedPrices.includes(range.id) ? "true" : undefined
                }
              >
                <span className="filter-checkbox-mark" aria-hidden="true" />
                <span>{range.label}</span>
              </Link>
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
              <Link
                key={fabric}
                to={getFilterUrl("fabrics", selectedFabrics, fabric)}
                className={`filter-checkbox ${
                  selectedFabrics.includes(fabric) ? "selected" : ""
                }`}
                aria-current={
                  selectedFabrics.includes(fabric) ? "true" : undefined
                }
              >
                <span className="filter-checkbox-mark" aria-hidden="true" />
                <span>{fabric}</span>
              </Link>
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
              <Link
                key={craft}
                to={getFilterUrl("crafts", selectedCrafts, craft)}
                className={`filter-checkbox ${
                  selectedCrafts.includes(craft) ? "selected" : ""
                }`}
                aria-current={
                  selectedCrafts.includes(craft) ? "true" : undefined
                }
              >
                <span className="filter-checkbox-mark" aria-hidden="true" />
                <span>{craft}</span>
              </Link>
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
              <Link
                key={swatch.name}
                to={getFilterUrl("colors", selectedColors, swatch.name)}
                className={`filter-checkbox ${
                  selectedColors.includes(swatch.name) ? "selected" : ""
                }`}
                aria-current={
                  selectedColors.includes(swatch.name) ? "true" : undefined
                }
              >
                <span className="filter-checkbox-mark" aria-hidden="true" />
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
              </Link>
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
              <Link
                key={occasion}
                to={getFilterUrl("occasions", selectedOccasions, occasion)}
                className={`filter-checkbox ${
                  selectedOccasions.includes(occasion) ? "selected" : ""
                }`}
                aria-current={
                  selectedOccasions.includes(occasion) ? "true" : undefined
                }
              >
                <span className="filter-checkbox-mark" aria-hidden="true" />
                <span>{occasion}</span>
              </Link>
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
        <div className="plp-filter-bar" aria-label="Product filters">
          <div className="plp-filter-bar-heading">
            <SlidersHorizontal size={17} />
            <span>Filters</span>
          </div>

          <div className="plp-filter-menu-list">
            {renderFilterSections()}
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              className="plp-filter-clear"
              onClick={clearAllFilters}
            >
              Clear All
            </button>
          )}
        </div>

        <div className="plp-layout">
          {/* PRODUCT CATALOG */}
          <div className="plp-catalog">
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
                  <Link
                    to={buildProductFilterUrl({
                      ...currentFilterUrlState,
                      category: ""
                    })}
                    className="filter-chip"
                  >
                    Category: {category} <X size={13} />
                  </Link>
                )}

                {selectedPrices.map((id) => {
                  const label =
                    PRICE_RANGES.find(
                      (range) => range.id === id
                    )?.label || id;

                  return (
                    <Link
                      key={id}
                      className="filter-chip"
                      to={getFilterUrl("prices", selectedPrices, id)}
                    >
                      {label} <X size={13} />
                    </Link>
                  );
                })}

                {selectedFabrics.map((fabric) => (
                  <Link
                    key={fabric}
                    className="filter-chip"
                    to={getFilterUrl("fabrics", selectedFabrics, fabric)}
                  >
                    Fabric: {fabric} <X size={13} />
                  </Link>
                ))}

                {selectedCrafts.map((craft) => (
                  <Link
                    key={craft}
                    className="filter-chip"
                    to={getFilterUrl("crafts", selectedCrafts, craft)}
                  >
                    Craft: {craft} <X size={13} />
                  </Link>
                ))}

                {selectedColors.map((color) => (
                  <Link
                    key={color}
                    className="filter-chip"
                    to={getFilterUrl("colors", selectedColors, color)}
                  >
                    Colour: {color} <X size={13} />
                  </Link>
                ))}

                {selectedOccasions.map((occasion) => (
                  <Link
                    key={occasion}
                    className="filter-chip"
                    to={getFilterUrl("occasions", selectedOccasions, occasion)}
                  >
                    Occasion: {occasion} <X size={13} />
                  </Link>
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