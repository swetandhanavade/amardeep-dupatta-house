import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import api from "../api";

const SiteConfigContext = createContext(null);

export const FALLBACK_THEME = {
  primaryColor: "#7A1C24",
  secondaryColor: "#C5A059",
  backgroundColor: "#FAF8F5",
  surfaceColor: "#FFFFFF",
  warmBackgroundColor: "#F3ECE2",
  textColor: "#222222",
  mutedTextColor: "#6A5F5A",
  buttonColor: "#7A1C24",
  buttonTextColor: "#FFFFFF",
  headingFont: "Plus Jakarta Sans",
  bodyFont: "Plus Jakarta Sans",
  headingScale: 100,
  bodyFontSize: 14,
  buttonRadius: 4,
  sectionSpacing: 72,
  logoUrl: "/amardeep-logo.png",
  faviconUrl: "/favicon.svg",
};

export const FALLBACK_BUSINESS_INFO = {
  brandName: "Amardeep Dupatta House",
  tagline: "Draped in Tradition · Dispatched Pan-India from Surat",
  phone: "+91 86963 86967",
  whatsappNumber: "918696386967",
  email: "care@amardeepdupattahouse.com",
  address: "Kashi Market, Ring Road, Surat, Gujarat, India",
  storeHours: "Mon – Sat: 10:30 AM – 8:30 PM",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Kashi%20Market%2C%20Ring%20Road%2C%20Surat%2C%20Gujarat%2C%20India&output=embed",
  mapDirectionsUrl:
    "https://www.google.com/maps/search/?api=1&query=Kashi+Market+Ring+Road+Surat+Gujarat+India",
  freeShippingThreshold: 999,
  currencySymbol: "₹",
  aboutSummary:
    "Amardeep Dupatta House celebrates generations of Indian handloom heritage—bringing timeless Banarasi, Bandhani, Phulkari, and bridal drapes to wardrobes across India.",
  copyrightText: "Amardeep Dupatta House. All rights reserved.",
  socialLinks: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    youtube: "",
    pinterest: "",
  },
};

export const FALLBACK_NAVIGATION = {
  announcementBar: {
    enabled: true,
    text: "✦ Free Shipping Across India on Orders Above ₹999 | Cash on Delivery Available ✦",
    link: "/products",
    backgroundColor: "#581118",
    textColor: "#FAF8F5",
  },
  headerLinks: [
    {
      id: "nav-new",
      label: "New Arrivals",
      url: "/new-arrivals",
      visible: true,
      type: "link",
    },
    {
      id: "nav-best",
      label: "Best Sellers",
      url: "/best-sellers",
      visible: true,
      type: "link",
    },
    {
      id: "nav-fabric",
      label: "Shop by Fabric",
      url: "/products",
      visible: true,
      type: "mega_fabric",
    },
    {
      id: "nav-occasion",
      label: "Shop by Occasion",
      url: "/products",
      visible: true,
      type: "mega_occasion",
    },
    {
      id: "nav-color",
      label: "Shop by Color",
      url: "/products",
      visible: true,
      type: "mega_color",
    },
    {
      id: "nav-all",
      label: "All Dupattas",
      url: "/products",
      visible: true,
      type: "link",
    },
    {
      id: "nav-about",
      label: "About",
      url: "/about",
      visible: true,
      type: "link",
    },
    {
      id: "nav-contact",
      label: "Contact",
      url: "/contact",
      visible: true,
      type: "link",
    },
  ],
  footerColumns: [
    {
      id: "col-shop",
      title: "Shop by Edit",
      links: [
        {
          id: "fl-1",
          label: "New Arrivals",
          url: "/new-arrivals",
          visible: true,
        },
        {
          id: "fl-2",
          label: "Best Sellers",
          url: "/best-sellers",
          visible: true,
        },
        {
          id: "fl-3",
          label: "Banarasi Dupattas",
          url: "/fabrics/banarasi",
          visible: true,
        },
        {
          id: "fl-4",
          label: "Bridal Edit",
          url: "/category/bridal-dupatta",
          visible: true,
        },
        {
          id: "fl-5",
          label: "Bandhani Collection",
          url: "/category/bandhani",
          visible: true,
        },
      ],
    },
    {
      id: "col-care",
      title: "Customer Care",
      links: [
        {
          id: "fc-1",
          label: "My Account & Orders",
          url: "/account",
          visible: true,
        },
        {
          id: "fc-2",
          label: "Saved Wishlist",
          url: "/wishlist",
          visible: true,
        },
        { id: "fc-3", label: "Shopping Cart", url: "/cart", visible: true },
        {
          id: "fc-4",
          label: "Our Heritage Story",
          url: "/about",
          visible: true,
        },
        {
          id: "fc-5",
          label: "Contact & Store",
          url: "/contact",
          visible: true,
        },
      ],
    },
    {
      id: "col-policies",
      title: "Policies",
      links: [
        {
          id: "fp-1",
          label: "Shipping Policy",
          url: "/shipping-policy",
          visible: true,
        },
        {
          id: "fp-2",
          label: "Return & Exchange Policy",
          url: "/return-policy",
          visible: true,
        },
        {
          id: "fp-3",
          label: "Privacy Policy",
          url: "/privacy-policy",
          visible: true,
        },
        {
          id: "fp-4",
          label: "Terms & Conditions",
          url: "/terms-and-conditions",
          visible: true,
        },
      ],
    },
  ],
};

export const FALLBACK_HOMEPAGE_SECTIONS = [
  {
    id: "sec-announcement",
    type: "announcement_bar",
    title: "Announcement Bar",
    visible: true,
    backgroundColor: "#581118",
    textColor: "#FAF8F5",
    settings: {
      text: "✦ Free Shipping Across India on Orders Above ₹999 | Cash on Delivery Available ✦",
      link: "/products",
    },
  },
  {
    id: "sec-header",
    type: "header",
    title: "Header Navigation",
    visible: true,
    backgroundColor: "#FFFFFF",
    textColor: "#222222",
    settings: {
      sticky: true,
      showSearch: true,
      showWishlist: true,
      showBag: true,
    },
  },
  {
    id: "sec-hero",
    type: "hero_banner",
    title: "Hero Banner",
    visible: true,
    backgroundColor: "#3D0A10",
    textColor: "#FFFFFF",
    settings: {
      autoPlay: true,
      intervalMs: 6500,
      slides: [
        {
          id: "bridal",
          eyebrow: "The Royal Bridal Edit 2026",
          title: "Draped in Tradition, Woven for Your Grandest Day",
          highlightWord: "Tradition,",
          subtitle:
            "Heirloom red and antique gold Zari, Gota Patti, and hand-embroidered bridal dupattas crafted for timeless wedding memories.",
          ctaText: "Shop Bridal Collection",
          ctaLink: "/occasions/bridal",
          secondaryText: "Explore All Dupattas",
          secondaryLink: "/products",
          image: "/images/red-embroidered-dupatta.jfif",
          fallback: "/images/red-embroidered-dupatta.jfif",
        },
        {
          id: "festive",
          eyebrow: "Authentic Artisanal Craft",
          title: "Timeless Bandhani & Festive Silk Drapes",
          highlightWord: "Bandhani",
          subtitle:
            "Celebrate sangeet, mehendi, and festive gatherings with vibrant Gujarati Bandhani and lustrous Banarasi weaves.",
          ctaText: "Shop Festive Edit",
          ctaLink: "/category/bandhani",
          secondaryText: "View Best Sellers",
          secondaryLink: "/best-sellers",
          image: "/images/magenta-embroidered-dupatta.jfif",
          fallback: "/images/magenta-embroidered-dupatta.jfif",
        },
        {
          id: "organza",
          eyebrow: "New Arrivals · Ivory & Pastels",
          title: "Featherlight Organza & Floral Elegance",
          highlightWord: "Organza",
          subtitle:
            "Delicate floral resham and Chanderi drapes tailored for effortless grace from daytime pujas to evening soirées.",
          ctaText: "Shop New Arrivals",
          ctaLink: "/new-arrivals",
          secondaryText: "Shop Ivory Edit",
          secondaryLink: "/colors/ivory",
          image: "/images/cream-embroidered-dupatta-model.jfif",
          fallback: "/images/cream-embroidered-dupatta-model.jfif",
        },
      ],
    },
  },
  {
    id: "sec-categories",
    type: "featured_categories",
    title: "Featured Categories",
    visible: true,
    backgroundColor: "#FFFFFF",
    textColor: "#222222",
    settings: {
      eyebrow: "SHOP BY FABRIC & WEAVE",
      heading: "Signature Indian Weaves",
      highlightWord: "Weaves",
      viewAllText: "View All Fabrics →",
      viewAllLink: "/products",
      useDatabaseCategories: true,
      items: [],
    },
  },
  {
    id: "sec-featured-products",
    type: "featured_products",
    title: "Featured Products",
    visible: true,
    backgroundColor: "",
    textColor: "#222222",
    settings: {
      eyebrow: "CURATED FOR EVERY CELEBRATION",
      heading: "Most-Loved Collections",
      highlightWord: "Collections",
      showTabs: true,
      defaultTab: "bestsellers",
      limit: 4,
    },
  },
  {
    id: "sec-color-palette",
    type: "color_palette",
    title: "Interactive Colour Palette",
    visible: true,
    backgroundColor: "#7A1C24",
    textColor: "#FFFFFF",
    settings: {
      eyebrow: "INTERACTIVE PALETTE",
      heading: "Shop by Colour",
      highlightWord: "Colour",
      description:
        "Tap a shade below to preview matching dupattas from our collection.",
      limit: 4,
    },
  },
  {
    id: "sec-promo-banners",
    type: "promotional_banner",
    title: "Promotional Banner",
    visible: true,
    backgroundColor: "",
    textColor: "#222222",
    settings: {
      cards: [
        {
          eyebrow: "WEDDING TROUSSEAU",
          heading: "Bridal Red & Gold Edit",
          description:
            "Auspicious crimson and antique zari drapes crafted to pair effortlessly with bridal lehengas.",
          ctaText: "Shop Bridal Edit",
          ctaLink: "/occasions/bridal",
          image: "/images/red-embroidered-dupatta.jfif",
          theme: "dark",
        },
        {
          eyebrow: "EFFORTLESS GRACE",
          heading: "Everyday Comfort Cottons",
          description:
            "Breathable Chanderi, cotton, and subtle floral embroidery designed for all-day Indian elegance.",
          ctaText: "Shop Daily Wear",
          ctaLink: "/fabrics/cotton",
          image: "/images/white-floral-dupatta.jfif",
          theme: "light",
        },
      ],
    },
  },
  {
    id: "sec-trust",
    type: "trust_strip",
    title: "Trust & Heritage Strip",
    visible: true,
    backgroundColor: "#FFFFFF",
    textColor: "#222222",
    settings: {
      items: [
        {
          icon: "Award",
          title: "100% Authentic Handloom",
          description:
            "Curated directly from master weavers & heritage karigars.",
        },
        {
          icon: "Truck",
          title: "Pan-India Delivery",
          description:
            "Free shipping on orders above ₹999 with Cash on Delivery.",
        },
        {
          icon: "RotateCcw",
          title: "Easy Returns",
          description: "Hassle-free 7-day return & exchange assurance.",
        },
        {
          icon: "ShieldCheck",
          title: "Decades of Trust",
          description:
            "Serving Indian families from Kashi Market, Surat since generations.",
        },
      ],
    },
  },
  {
    id: "sec-social",
    type: "social_media",
    title: "Instagram / Social Media Section",
    visible: true,
    backgroundColor: "",
    textColor: "#222222",
    settings: {
      eyebrow: "@AMARDEEPDUPATTAHOUSE · LOOKBOOK",
      heading: "Styled by Our Community",
      highlightWord: "Community",
      ctaText: "Shop Styled Looks →",
      ctaLink: "/products",
      items: [
        {
          title: "Royal Sindoori Bridal Drape",
          tag: "Bridal Edit",
          image: "/images/red-embroidered-dupatta.jfif",
          fallback: "/images/red-embroidered-dupatta.jfif",
          link: "/category/bridal-dupatta",
        },
        {
          title: "Bandhani Festive Heritage",
          tag: "Gujarati Craft",
          image: "/images/magenta-embroidered-dupatta.jfif",
          fallback: "/images/magenta-embroidered-dupatta.jfif",
          link: "/category/bandhani",
        },
        {
          title: "Ivory Resham Grace",
          tag: "Daytime Floral",
          image: "/images/cream-embroidered-dupatta-model.jfif",
          fallback: "/images/cream-embroidered-dupatta-model.jfif",
          link: "/colors/ivory",
        },
        {
          title: "Rani Phulkari Statement",
          tag: "Party Wear",
          image: "/images/white-floral-dupatta.jfif",
          fallback: "/images/white-floral-dupatta.jfif",
          link: "/category/party-wear",
        },
      ],
    },
  },
  {
    id: "sec-testimonials",
    type: "testimonials",
    title: "Testimonials",
    visible: true,
    backgroundColor: "",
    textColor: "#222222",
    settings: {
      eyebrow: "CUSTOMER STORIES",
      heading: "Loved Across India",
      highlightWord: "India",
      items: [
        {
          quote:
            "Ordered a red bridal zari dupatta for my sister's wedding in Jaipur. The border detailing and 2.5m fall looked truly royal, and delivery arrived in 3 days!",
          author: "Ananya Sharma",
          city: "Jaipur, Rajasthan",
          rating: 5,
        },
        {
          quote:
            "The Bandhani silk dupatta has such rich colourfast dye and soft drape. Amardeep Dupatta House is my go-to boutique for festive gifting.",
          author: "Meera Patel",
          city: "Ahmedabad, Gujarat",
          rating: 5,
        },
        {
          quote:
            "Bought three ivory floral and Chanderi dupattas for summer ceremonies. Authentic handloom feel and seamless Cash on Delivery experience.",
          author: "Ritu Malhotra",
          city: "New Delhi",
          rating: 5,
        },
      ],
    },
  },
  {
    id: "sec-store",
    type: "store_locator",
    title: "Flagship Store Visit Band",
    visible: true,
    backgroundColor: "#F3ECE2",
    textColor: "#222222",
    settings: {
      eyebrow: "VISIT OUR FLAGSHIP BOUTIQUE",
      heading: "Amardeep Dupatta House, Surat",
      highlightWord: "Surat",
      ctaText: "Get Directions ↗",
      secondaryText: "Contact Store",
    },
  },
  {
    id: "sec-footer",
    type: "footer",
    title: "Footer",
    visible: true,
    backgroundColor: "#3D0A10",
    textColor: "#FAF8F5",
    settings: {
      showConciergeBand: true,
      conciergeEyebrow: "THE AMARDEEP STYLING CONCIERGE",
      conciergeHeading: "Find the drape that tells your story.",
      conciergeHighlight: "your story.",
      conciergeButtonText: "Chat on WhatsApp ↗",
    },
  },
];

const adjustHex = (hex, amount) => {
  if (!/^#[0-9a-f]{6}$/i.test(String(hex || ""))) return hex;
  const num = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

const applyThemeToDocument = (theme = {}) => {
  if (typeof document === "undefined") return;
  const merged = { ...FALLBACK_THEME, ...theme };
  const root = document.documentElement;

  const primary = merged.primaryColor || "#7A1C24";
  const secondary = merged.secondaryColor || "#C5A059";
  const primaryDeep = adjustHex(primary, -34);
  const secondaryLight = adjustHex(secondary, 35);

  root.style.setProperty("--maroon", primary);
  root.style.setProperty("--wine", primary);
  root.style.setProperty("--maroon-deep", primaryDeep);
  root.style.setProperty("--wine2", primaryDeep);
  root.style.setProperty("--gold", secondary);
  root.style.setProperty("--gold-light", secondaryLight);
  root.style.setProperty("--gold2", secondaryLight);
  root.style.setProperty("--bg-ivory", merged.backgroundColor || "#FAF8F5");
  root.style.setProperty("--paper", merged.backgroundColor || "#FAF8F5");
  root.style.setProperty("--bg-surface", merged.surfaceColor || "#FFFFFF");
  root.style.setProperty("--bg-warm", merged.warmBackgroundColor || "#F3ECE2");
  root.style.setProperty("--cream", merged.warmBackgroundColor || "#F3ECE2");
  root.style.setProperty("--charcoal", merged.textColor || "#222222");
  root.style.setProperty("--ink", merged.textColor || "#222222");
  root.style.setProperty("--muted", merged.mutedTextColor || "#6A5F5A");
  root.style.setProperty("--btn-bg", merged.buttonColor || primary);
  root.style.setProperty("--btn-text", merged.buttonTextColor || "#FFFFFF");

  const bodyFont = merged.bodyFont || "Plus Jakarta Sans";
  const headingFont = merged.headingFont || bodyFont;
  root.style.setProperty(
    "--sans",
    `"${bodyFont}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
  );
  root.style.setProperty(
    "--serif",
    `"${headingFont}", "${bodyFont}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
  );
  root.style.setProperty(
    "--display",
    `"${headingFont}", "${bodyFont}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
  );

  root.style.setProperty(
    "--radius-sm",
    `${Number(merged.buttonRadius ?? 4)}px`,
  );
  root.style.setProperty(
    "--section-spacing",
    `${Number(merged.sectionSpacing ?? 72)}px`,
  );
  root.style.setProperty(
    "--body-font-size",
    `${Number(merged.bodyFontSize ?? 14)}px`,
  );
  root.style.setProperty(
    "--heading-scale",
    String(Number(merged.headingScale ?? 100) / 100),
  );

  document.body.style.fontSize = `${Number(merged.bodyFontSize ?? 14)}px`;

  // Dynamically load chosen Google Fonts
  const fonts = Array.from(new Set([headingFont, bodyFont])).filter(Boolean);
  const families = fonts
    .map((f) => `family=${encodeURIComponent(f)}:wght@400;500;600;700;800`)
    .join("&");

  if (families) {
    let link = document.getElementById("dynamic-google-fonts");
    if (!link) {
      link = document.createElement("link");
      link.id = "dynamic-google-fonts";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    const href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
    if (link.href !== href) {
      link.href = href;
    }
  }

  // Update favicon if customized
  if (merged.faviconUrl) {
    let iconLink = document.querySelector('link[rel="icon"]');
    if (!iconLink) {
      iconLink = document.createElement("link");
      iconLink.rel = "icon";
      document.head.appendChild(iconLink);
    }
    if (iconLink.getAttribute("href") !== merged.faviconUrl) {
      iconLink.setAttribute("href", merged.faviconUrl);
    }
  }

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute("content", primary);
  }
};

export function SiteConfigProvider({ children }) {
  const location = useLocation();
  const [siteConfig, setSiteConfig] = useState({
    theme: FALLBACK_THEME,
    businessInfo: FALLBACK_BUSINESS_INFO,
    navigation: FALLBACK_NAVIGATION,
    homepageSections: FALLBACK_HOMEPAGE_SECTIONS,
  });
  const [previewOverride, setPreviewOverride] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loadingConfig, setLoadingConfig] = useState(true);

  const isPreviewMode =
    new URLSearchParams(location.search).get("preview") === "1";

  const refreshSiteConfig = useCallback(async () => {
    try {
      const [siteRes, catRes] = await Promise.all([
        api.get("/site/public"),
        api.get("/categories"),
      ]);

      if (siteRes.data?.config) {
        setSiteConfig(siteRes.data.config);
      }

      if (Array.isArray(catRes.data?.categories)) {
        setCategories(catRes.data.categories);
      }
    } catch (err) {
      console.error("Failed to fetch public site configuration:", err);
    } finally {
      setLoadingConfig(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteConfig();
  }, [refreshSiteConfig]);

  // Listen for live preview updates from Admin Customize Website editor
  useEffect(() => {
    if (!isPreviewMode || typeof window === "undefined") return;

    const handleMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "AMARDEEP_PREVIEW_UPDATE" && event.data.config) {
        setPreviewOverride(event.data.config);
      }
    };

    window.addEventListener("message", handleMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        { type: "AMARDEEP_PREVIEW_READY" },
        window.location.origin,
      );
    }

    return () => window.removeEventListener("message", handleMessage);
  }, [isPreviewMode]);

  const activeConfig = previewOverride || siteConfig;

  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    if (!isAdminRoute || isPreviewMode) {
      applyThemeToDocument(activeConfig.theme);
    } else if (typeof document !== "undefined") {
      document.body.style.fontSize = "";
    }
  }, [activeConfig.theme, isAdminRoute, isPreviewMode]);

  const value = useMemo(
    () => ({
      siteConfig: activeConfig,
      theme: { ...FALLBACK_THEME, ...(activeConfig.theme || {}) },
      businessInfo: {
        ...FALLBACK_BUSINESS_INFO,
        ...(activeConfig.businessInfo || {}),
        socialLinks: {
          ...FALLBACK_BUSINESS_INFO.socialLinks,
          ...(activeConfig.businessInfo?.socialLinks || {}),
        },
      },
      navigation: {
        ...FALLBACK_NAVIGATION,
        ...(activeConfig.navigation || {}),
        announcementBar: {
          ...FALLBACK_NAVIGATION.announcementBar,
          ...(activeConfig.navigation?.announcementBar || {}),
        },
      },
      homepageSections: Array.isArray(activeConfig.homepageSections)
        ? activeConfig.homepageSections
        : FALLBACK_HOMEPAGE_SECTIONS,
      categories,
      loadingConfig,
      isPreviewMode,
      refreshSiteConfig,
    }),
    [activeConfig, categories, loadingConfig, isPreviewMode, refreshSiteConfig],
  );

  return (
    <SiteConfigContext.Provider value={value}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export const useSiteConfig = () => {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error("useSiteConfig must be used inside SiteConfigProvider.");
  }
  return ctx;
};
