
// Shared product taxonomy, attribute inference, and formatting helpers
// Keeps full compatibility with the existing MongoDB Product schema.

export const FREE_SHIPPING_THRESHOLD = 999;

export const FABRICS = [
  "Banarasi",
  "Phulkari",
  "Chanderi",
  "Organza",
  "Cotton",
  "Silk",
  "Georgette",
  "Net",
  "Velvet"
];

export const OCCASIONS = [
  "Bridal",
  "Festive",
  "Party Wear",
  "Daily Wear"
];

export const CRAFTS = [
  "Zari",
  "Gota Patti",
  "Embroidery",
  "Mirror Work",
  "Bandhani",
  "Floral"
];

export const COLOR_PALETTE = [
  { name: "Red", hex: "#B91C1C", aliases: ["red", "crimson", "sindoori", "scarlet", "laal"] },
  { name: "Maroon", hex: "#7A1C24", aliases: ["maroon", "wine", "burgundy", "plum", "maroon-gold"] },
  { name: "Gold", hex: "#C5A059", aliases: ["gold", "golden", "champagne", "mustard", "yellow", "haldi"] },
  { name: "Pastel Pink", hex: "#E6A4B4", aliases: ["pink", "pastel pink", "rose", "blush", "magenta", "rani", "fuchsia"] },
  { name: "Emerald Green", hex: "#1B5E3F", aliases: ["green", "emerald", "mehendi", "mint", "teal", "bottle green"] },
  { name: "Ivory", hex: "#F3ECE0", border: "#C8B89E", aliases: ["ivory", "cream", "white", "off-white", "beige", "ecru"] }
];

// Six circular images displayed below "Signature Indian Weaves"
// Clean navigation URLs are configured here.
export const FABRIC_SHOWCASE = [
  {
    name: "Banarasi",
    tagline: "Woven Zari Heirloom",
    image: "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796289063/amardeep-dupatta-house/products/lntphwj8atrshk1gxyj3.jpg",
    fallback: "/images/red-embroidered-dupatta.jfif",
    query: "/fabrics/banarasi"
  },
  {
    name: "Phulkari",
    tagline: "Vibrant Punjabi Threadwork",
    image: "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796288626/amardeep-dupatta-house/products/gi7yp1phfjklekfqfynx.jpg",
    fallback: "/images/magenta-embroidered-dupatta.jfif",
    query: "/fabrics/phulkari"
  },
  {
    name: "Bandhani",
    tagline: "Hand-Tied Gujarati Craft",
    image: "/images/magenta-embroidered-dupatta.jfif",
    fallback: "/images/magenta-embroidered-dupatta.jfif",
    query: "/collections/bandhani"
  },
  {
    name: "Organza",
    tagline: "Sheer Floral Elegance",
    image: "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796288251/amardeep-dupatta-house/products/hfggokehybucbpjoeipy.jpg",
    fallback: "/images/cream-embroidered-dupatta-model.jfif",
    query: "/fabrics/organza"
  },
  {
    name: "Bridal Dupattas",
    tagline: "Sacred Wedding Drapes",
    image: "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796289166/amardeep-dupatta-house/products/j7ldvuymlly2emvbem8s.jpg",
    fallback: "/images/red-embroidered-dupatta.jfif",
    query: "/collections/bridal-dupatta"
  },
  {
    name: "Chanderi & Cotton",
    tagline: "Breathable Grace",
    image: "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796288319/amardeep-dupatta-house/products/otimu6njnxremqyuxgea.jpg",
    fallback: "/images/white-floral-dupatta.jfif",
    query: "/fabrics/cotton"
  }
];

export const PRICE_RANGES = [
  { id: "under-1000", label: "Under ₹1,000", min: 0, max: 999 },
  { id: "1000-2000", label: "₹1,000 – ₹2,000", min: 1000, max: 2000 },
  { id: "2000-3500", label: "₹2,000 – ₹3,500", min: 2000, max: 3500 },
  { id: "above-3500", label: "Above ₹3,500", min: 3501, max: Infinity }
];

export const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export const getProductDiscount = (price, compareAtPrice) => {
  const p = Number(price || 0);
  const c = Number(compareAtPrice || 0);

  if (c > p && c > 0) {
    return Math.round(((c - p) / c) * 100);
  }

  return 0;
};

// Ensures ProductCard pricing stays consistent with PDP / QuickView auto-selected variations
export const getProductDisplayPricing = (product) => {
  const activeVars = (product?.variations || []).filter(
    (v) => v.isActive !== false
  );

  if (activeVars.length > 0) {
    const sorted = [...activeVars].sort(
      (a, b) => Number(a.price || 0) - Number(b.price || 0)
    );

    const minVar = sorted[0];
    const maxVar = sorted[sorted.length - 1];

    return {
      price: Number(minVar.price || 0),
      compareAtPrice: Number(minVar.compareAtPrice || 0),
      hasRange: Number(minVar.price || 0) !== Number(maxVar.price || 0),
      defaultVariation: minVar
    };
  }

  return {
    price: Number(product?.price || 0),
    compareAtPrice: Number(product?.compareAtPrice || 0),
    hasRange: false,
    defaultVariation: null
  };
};

const getSearchableText = (product) => {
  const variationText = (product?.variations || [])
    .map((v) => `${v.color || ""} ${v.fabric || ""} ${v.size || ""}`)
    .join(" ");

  return `${product?.name || ""} ${product?.category || ""} ${product?.collection || ""} ${product?.description || ""} ${product?.fabric || ""} ${product?.color || ""} ${variationText}`.toLowerCase();
};

export const getProductFabrics = (product) => {
  const text = getSearchableText(product);

  const matched = FABRICS.filter((fabric) =>
    text.includes(fabric.toLowerCase())
  );

  if (matched.length > 0) return matched;

  const cat = String(product?.category || "").toLowerCase();

  if (cat.includes("net")) return ["Net"];
  if (cat.includes("bridal")) return ["Silk", "Net"];
  if (cat.includes("bandhani")) return ["Silk", "Cotton"];
  if (cat.includes("floral")) return ["Organza", "Chanderi"];
  if (cat.includes("white")) return ["Cotton", "Chanderi"];
  if (cat.includes("party")) return ["Net", "Silk"];
  if (cat.includes("designer")) return ["Banarasi", "Organza"];

  return ["Silk"];
};

export const getProductCrafts = (product) => {
  const text = getSearchableText(product);

  const matched = CRAFTS.filter((craft) =>
    text.includes(craft.toLowerCase())
  );

  if (matched.length > 0) return matched;

  const cat = String(product?.category || "").toLowerCase();

  if (cat.includes("bridal")) return ["Zari", "Embroidery"];
  if (cat.includes("bandhani")) return ["Bandhani", "Gota Patti"];
  if (cat.includes("floral")) return ["Floral", "Embroidery"];
  if (cat.includes("white")) return ["Embroidery", "Floral"];
  if (cat.includes("party")) return ["Zari", "Mirror Work"];

  return ["Embroidery"];
};

export const getProductOccasions = (product) => {
  const text = getSearchableText(product);

  const matched = OCCASIONS.filter((occasion) =>
    text.includes(occasion.toLowerCase())
  );

  const cat = String(product?.category || "").toLowerCase();

  if (cat.includes("bridal") && !matched.includes("Bridal")) {
    matched.push("Bridal");
  }

  if (
    (cat.includes("party") || cat.includes("designer")) &&
    !matched.includes("Party Wear")
  ) {
    matched.push("Party Wear");
  }

  if (
    (cat.includes("bandhani") || cat.includes("red net") || cat.includes("dupattas")) &&
    !matched.includes("Festive")
  ) {
    matched.push("Festive");
  }

  if (
    (cat.includes("white") || cat.includes("floral")) &&
    !matched.includes("Daily Wear")
  ) {
    matched.push("Daily Wear");
  }

  return matched.length > 0 ? matched : ["Festive"];
};

const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const hasWordMatch = (text, alias) =>
  new RegExp(`\\b${escapeRegExp(alias)}\\b`, "i").test(text);

export const getProductColors = (product, palette = COLOR_PALETTE) => {
  const text = getSearchableText(product);
  const matched = new Set();

  palette.forEach((swatch) => {
    const aliases = [
      swatch.name,
      ...(Array.isArray(swatch.aliases) ? swatch.aliases : [])
    ];
    if (aliases.some((alias) => hasWordMatch(text, alias))) {
      matched.add(swatch.name);
    }
  });

  (product?.variations || []).forEach((v) => {
    const c = String(v.color || "").toLowerCase();

    palette.forEach((swatch) => {
      const aliases = [
        swatch.name,
        ...(Array.isArray(swatch.aliases) ? swatch.aliases : [])
      ];
      if (aliases.some((alias) => hasWordMatch(c, alias))) {
        matched.add(swatch.name);
      }
    });
  });

  if (matched.size === 0) {
    const cat = String(product?.category || "").toLowerCase();

    if (cat.includes("bridal") || cat.includes("red")) {
      matched.add("Red");
    } else if (
      cat.includes("white") ||
      cat.includes("floral") ||
      cat.includes("dupattas")
    ) {
      matched.add("Ivory");
    } else if (cat.includes("party")) {
      matched.add("Pastel Pink");
    } else {
      matched.add("Gold");
    }
  }

  return Array.from(matched);
};

export const getProductGallery = (product, selectedVariation = null) => {
  if (!product) return [];

  const list = [];

  if (selectedVariation?.image) list.push(selectedVariation.image);
  if (product.image) list.push(product.image);

  if (Array.isArray(product.images)) {
    product.images.forEach((img) => {
      if (img) list.push(img);
    });
  }

  if (Array.isArray(product.variations)) {
    product.variations.forEach((v) => {
      if (v.isActive !== false && v.image) list.push(v.image);
    });
  }

  return Array.from(new Set(list.filter(Boolean)));
};

export const getProductSku = (product, selectedVariation = null) => {
  if (selectedVariation?.sku) return selectedVariation.sku;

  const suffix = String(product?._id || "0000").slice(-6).toUpperCase();

  return `ADH-${suffix}`;
};

export const getDefaultVariationSelection = (product) => {
  const activeVars = (product?.variations || []).filter(
    (v) => v.isActive !== false
  );
  if (activeVars.length === 0) {
    return { color: "", size: "" };
  }
  const sortedVars = [...activeVars].sort(
    (a, b) => Number(a.price || 0) - Number(b.price || 0)
  );
  return {
    color: sortedVars[0].color || "",
    size: sortedVars[0].size || ""
  };
};

// Resolves independent Colour + Size selections without overwriting either choice
export const resolveVariationSelection = (
  product,
  selectedColor = "",
  selectedSize = ""
) => {
  const activeVars = (product?.variations || []).filter(
    (v) => v.isActive !== false
  );

  if (activeVars.length === 0) {
    return {
      variations: [],
      colors: [],
      sizes: [],
      exactVariation: null,
      effectiveVariation: null,
      price: Number(product?.price || 0),
      compareAtPrice: Number(product?.compareAtPrice || 0),
      stock: Number(product?.stock || 0),
      image: product?.image || "",
      sku: getProductSku(product, null),
      variationId: null
    };
  }

  const colors = [...new Set(activeVars.map((v) => v.color).filter(Boolean))];
  const sizes = [...new Set(activeVars.map((v) => v.size).filter(Boolean))];

  const exactVariation =
    activeVars.find(
      (v) =>
        (!selectedColor || v.color === selectedColor) &&
        (!selectedSize || v.size === selectedSize)
    ) || null;

  const colorVariation =
    (selectedColor && activeVars.find((v) => v.color === selectedColor)) || null;
  const sizeVariation =
    (selectedSize && activeVars.find((v) => v.size === selectedSize)) || null;

  const source = exactVariation || colorVariation || sizeVariation || activeVars[0];
  const resolvedImage =
    colorVariation?.image || exactVariation?.image || source?.image || product?.image || "";

  const effectiveVariation = {
    _id: source._id,
    color: selectedColor || source.color || "",
    size: selectedSize || source.size || "",
    price: Number(source.price),
    compareAtPrice: Number(source.compareAtPrice || 0),
    stock: Number(source.stock || 0),
    image: resolvedImage,
    sku: exactVariation?.sku || colorVariation?.sku || source.sku || ""
  };

  return {
    variations: activeVars,
    colors,
    sizes,
    exactVariation,
    effectiveVariation,
    price: effectiveVariation.price,
    compareAtPrice: effectiveVariation.compareAtPrice,
    stock: effectiveVariation.stock,
    image: resolvedImage,
    sku: getProductSku(product, effectiveVariation),
    variationId: source._id
  };
};

export const getPincodeEstimate = (pincode) => {
  const clean = String(pincode || "").trim();

  if (!/^[1-9][0-9]{5}$/.test(clean)) {
    return {
      valid: false,
      message: "Please enter a valid 6-digit Indian pincode."
    };
  }

  const firstDigit = clean[0];

  let days = "4–6 business days";
  let region = "Pan-India Express";

  if (firstDigit === "3" || firstDigit === "4") {
    days = "2–3 business days";
    region = "West India Priority (Dispatched from Surat)";
  } else if (["1", "2", "5", "6"].includes(firstDigit)) {
    days = "3–5 business days";
    region = "Metro & Tier-1 Courier";
  }

  return {
    valid: true,
    days,
    region,
    codAvailable: true,
    message: `Delivery available to ${clean} in ${days}. Cash on Delivery available.`
  };
};

export const FALLBACK_PRODUCTS = [
  {
    _id: "demo1",
    slug: "royal-red-bridal-embroidered-dupatta",
    name: "Royal Red Bridal Zari Embroidered Dupatta",
    category: "Bridal Dupatta",
    collection: "Best Sellers",
    description: "Heirloom crimson bridal dupatta adorned with intricate antique gold zari embroidery and scalloped kiran border.",
    price: 2499,
    compareAtPrice: 3499,
    image: "/images/red-embroidered-dupatta.jfif",
    images: ["/images/red-embroidered-dupatta.jfif"],
    stock: 12,
    variations: []
  },
  {
    _id: "demo2",
    slug: "traditional-bandhani-silk-dupatta",
    name: "Traditional Gujarati Bandhani Silk Dupatta",
    category: "Bandhani",
    collection: "Best Sellers",
    description: "Authentic hand-tied Bandhani dots on lustrous silk-blend drape finished with delicate gota patti edging.",
    price: 1499,
    compareAtPrice: 1999,
    image: "/images/magenta-embroidered-dupatta.jfif",
    images: ["/images/magenta-embroidered-dupatta.jfif"],
    stock: 18,
    variations: []
  },
  {
    _id: "demo3",
    slug: "ivory-organza-floral-dupatta",
    name: "Ivory Organza Floral Resham Dupatta",
    category: "Floral Dupatta",
    collection: "New Arrivals",
    description: "Featherlight ivory organza featuring hand-inspired pastel floral embroidery, ideal for daytime celebrations.",
    price: 1899,
    compareAtPrice: 2499,
    image: "/images/cream-embroidered-dupatta-model.jfif",
    images: [
      "/images/cream-embroidered-dupatta-model.jfif",
      "/images/white-floral-dupatta.jfif"
    ],
    stock: 10,
    variations: []
  },
  {
    _id: "demo4",
    slug: "magenta-phulkari-festive-dupatta",
    name: "Rani Magenta Phulkari Festive Dupatta",
    category: "Party Wear",
    collection: "New Arrivals",
    description: "Vibrant rani pink festive dupatta rich with geometric threadwork and subtle mirror accents.",
    price: 1999,
    compareAtPrice: 2799,
    image: "/images/magenta-embroidered-dupatta.jfif",
    images: ["/images/magenta-embroidered-dupatta.jfif"],
    stock: 9,
    variations: []
  },
  {
    _id: "demo5",
    slug: "white-chanderi-chikankari-dupatta",
    name: "Pure Ivory Chanderi Floral Embroidery Dupatta",
    category: "White Embroidery",
    collection: "New Arrivals",
    description: "Graceful off-white Chanderi cotton-silk weave with delicate tonal floral motifs for everyday luxury.",
    price: 1299,
    compareAtPrice: 1699,
    image: "/images/white-floral-dupatta.jfif",
    images: [
      "/images/white-floral-dupatta.jfif",
      "/images/cream-embroidered-dupatta-model.jfif"
    ],
    stock: 15,
    variations: []
  },
  {
    _id: "demo6",
    slug: "bridal-red-net-gota-patti-dupatta",
    name: "Bridal Crimson Net Gota Patti Dupatta",
    category: "Red Net Dupatta",
    collection: "Best Sellers",
    description: "Sheer bridal net dupatta in auspicious sindoori red with heavy zari & gota patti pallu border.",
    price: 2899,
    compareAtPrice: 3999,
    image: "/images/red-embroidered-dupatta.jfif",
    images: ["/images/red-embroidered-dupatta.jfif"],
    stock: 7,
    variations: []
  }
];
