const FILTER_PATHS = [
  ["category", "categories", "/category"],
  ["colors", "colors", "/colors"],
  ["fabrics", "fabrics", "/fabrics"],
  ["crafts", "crafts", "/crafts"],
  ["occasions", "occasions", "/occasions"],
  ["prices", "prices", "/prices"]
];

const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const asValues = (value) =>
  (Array.isArray(value) ? value : [value]).filter(Boolean);

export const buildProductFilterUrl = (filtersInput = {}) => {
  const {
    collection = "",
    search = ""
  } = filtersInput;
  const filters = FILTER_PATHS.map(([property, segment, singlePath]) => ({
    segment,
    singlePath,
    values: asValues(filtersInput[property])
  }));
  const selectedCount = filters.reduce(
    (count, filter) => count + filter.values.length,
    0
  );
  const collectionSlug = slugify(collection);
  let path;

  if (selectedCount === 0 && !collectionSlug) {
    path = "/products";
  } else if (selectedCount === 0 && collectionSlug) {
    path = `/${collectionSlug}`;
  } else if (
    selectedCount === 1 &&
    !collectionSlug &&
    filters.some((filter) => filter.values.length === 1)
  ) {
    const filter = filters.find((item) => item.values.length === 1);
    path = `${filter.singlePath}/${slugify(filter.values[0])}`;
  } else {
    const segments = [];

    if (collectionSlug) {
      segments.push("collections", collectionSlug);
    }

    filters.forEach(({ segment, values }) => {
      values.forEach((value) => {
        segments.push(segment, slugify(value));
      });
    });

    path = `/products/${segments.join("/")}`;
  }

  if (search) {
    path += `?${new URLSearchParams({ search }).toString()}`;
  }

  return path;
};

export const normalizeProductFilterUrl = (url) => {
  if (typeof url !== "string") return url;

  const separator = url.indexOf("?");
  if (separator === -1) return url;

  const pathname = url.slice(0, separator);
  if (pathname !== "/products" && pathname !== "/products/") return url;

  const params = new URLSearchParams(url.slice(separator + 1));
  const filterParams = [
    "category",
    "color",
    "fabric",
    "craft",
    "occasion",
    "price",
    "collection"
  ];

  if (!filterParams.some((key) => params.has(key))) return url;

  return buildProductFilterUrl({
    category: params.get("category") || "",
    colors: params.getAll("color"),
    fabrics: params.getAll("fabric"),
    crafts: params.getAll("craft"),
    occasions: params.getAll("occasion"),
    prices: params.getAll("price"),
    collection: params.get("collection") || "",
    search: params.get("search") || ""
  });
};
