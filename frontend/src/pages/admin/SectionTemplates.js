export const SECTION_TEMPLATES = [
  {
    type: "announcement_bar",
    label: "Announcement Bar",
    description: "Top promotional bar above header",
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "announcement_bar",
      title: "Announcement Bar",
      visible: true,
      backgroundColor: "#581118",
      textColor: "#FAF8F5",
      settings: {
        text: "✦ Free Shipping Across India on Orders Above ₹999 | Cash on Delivery Available ✦",
        link: "/products"
      }
    })
  },
  {
    type: "header",
    label: "Header",
    description: "Store logo, navigation & search bar",
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "header",
      title: "Header Navigation",
      visible: true,
      backgroundColor: "#FFFFFF",
      textColor: "#222222",
      settings: {
        sticky: true,
        showSearch: true,
        showWishlist: true,
        showBag: true
      }
    })
  },
  {
    type: "hero_banner",
    label: "Hero Banner",
    description: "Full-width rotating bridal & festive slides",
    create: () => ({
      id: `sec-${Date.now()}`,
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
            id: `slide-${Date.now()}`,
            eyebrow: "New Festive Edit",
            title: "Draped in Tradition, Crafted for Grace",
            highlightWord: "Tradition,",
            subtitle:
              "Explore heirloom Zari, Bandhani, and hand-embroidered dupattas from Surat.",
            ctaText: "Shop Collection",
            ctaLink: "/products",
            secondaryText: "View Best Sellers",
            secondaryLink: "/products?collection=Best%20Sellers",
            image: "/images/red-embroidered-dupatta.jfif",
            fallback: "/images/red-embroidered-dupatta.jfif"
          }
        ]
      }
    })
  },
  {
    type: "featured_categories",
    label: "Featured Categories",
    description: "Circular category & fabric showcase",
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "featured_categories",
      title: "Featured Categories",
      visible: true,
      backgroundColor: "#FFFFFF",
      textColor: "#222222",
      settings: {
        eyebrow: "SHOP BY CATEGORY",
        heading: "Signature Indian Weaves",
        highlightWord: "Weaves",
        viewAllText: "View All →",
        viewAllLink: "/products",
        useDatabaseCategories: true,
        items: []
      }
    })
  },
  {
    type: "featured_products",
    label: "Featured Products",
    description: "Curated tabbed product showcase",
    create: () => ({
      id: `sec-${Date.now()}`,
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
        limit: 4
      }
    })
  },
  {
    type: "new_arrivals",
    label: "New Arrivals",
    description: "Dedicated grid for newest dupattas",
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "new_arrivals",
      title: "New Arrivals",
      visible: true,
      backgroundColor: "",
      textColor: "#222222",
      settings: {
        eyebrow: "FRESH FROM THE LOOM",
        heading: "New Arrivals",
        highlightWord: "Arrivals",
        description: "Latest bridal, festive, and handloom drapes added to our boutique.",
        ctaText: "View All New Arrivals →",
        ctaLink: "/products?collection=New%20Arrivals",
        limit: 4
      }
    })
  },
  {
    type: "color_palette",
    label: "Interactive Colour Palette",
    description: "Interactive colour swatches with product preview",
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "color_palette",
      title: "Interactive Colour Palette",
      visible: true,
      backgroundColor: "#7A1C24",
      textColor: "#FFFFFF",
      settings: {
        eyebrow: "INTERACTIVE PALETTE",
        heading: "Shop by Colour",
        highlightWord: "Colour",
        description: "Tap a shade below to preview matching dupattas.",
        limit: 4
      }
    })
  },
  {
    type: "promotional_banner",
    label: "Promotional Banner",
    description: "Split promotional cards with image & CTA",
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "promotional_banner",
      title: "Promotional Banner",
      visible: true,
      backgroundColor: "",
      textColor: "#222222",
      settings: {
        cards: [
          {
            eyebrow: "SEASONAL EDIT",
            heading: "Bridal Red & Gold Edit",
            description: "Crafted to pair effortlessly with bridal lehengas.",
            ctaText: "Shop Bridal Edit",
            ctaLink: "/products?occasion=Bridal",
            image: "/images/red-embroidered-dupatta.jfif",
            theme: "dark"
          }
        ]
      }
    })
  },
  {
    type: "about_us",
    label: "About Us Section",
    description: "Heritage brand story with feature image",
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "about_us",
      title: "About Us Section",
      visible: true,
      backgroundColor: "#F3ECE2",
      textColor: "#222222",
      settings: {
        eyebrow: "OUR HERITAGE STORY",
        heading: "Tradition, thoughtfully reimagined.",
        highlightWord: "reimagined.",
        description:
          "From our flagship boutique at Kashi Market, Surat, we curate authentic Banarasi, Bandhani, and bridal dupattas.",
        image: "/images/cream-embroidered-dupatta-model.jfif",
        ctaText: "Read Our Story",
        ctaLink: "/about",
        secondaryText: "Visit Our Store",
        secondaryLink: "/contact"
      }
    })
  },
  {
    type: "trust_strip",
    label: "Trust & Heritage Strip",
    description: "4-column store guarantees & highlights",
    create: () => ({
      id: `sec-${Date.now()}`,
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
            description: "Curated directly from master weavers."
          },
          {
            icon: "Truck",
            title: "Pan-India Delivery",
            description: "Free shipping on orders above ₹999."
          },
          {
            icon: "RotateCcw",
            title: "Easy Returns",
            description: "7-day return & exchange assurance."
          },
          {
            icon: "ShieldCheck",
            title: "Decades of Trust",
            description: "Serving Indian families from Surat."
          }
        ]
      }
    })
  },
  {
    type: "testimonials",
    label: "Testimonials",
    description: "Customer reviews and ratings grid",
    create: () => ({
      id: `sec-${Date.now()}`,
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
            quote: "Beautiful bridal zari border and fast delivery!",
            author: "Ananya Sharma",
            city: "Jaipur, Rajasthan",
            rating: 5
          }
        ]
      }
    })
  },
  {
    type: "social_media",
    label: "Instagram / Social Media Section",
    description: "Lookbook & social media gallery cards",
    create: () => ({
      id: `sec-${Date.now()}`,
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
            title: "Royal Bridal Drape",
            tag: "Bridal Edit",
            image: "/images/red-embroidered-dupatta.jfif",
            fallback: "/images/red-embroidered-dupatta.jfif",
            link: "/products?category=Bridal%20Dupatta"
          }
        ]
      }
    })
  },
  {
    type: "newsletter",
    label: "Newsletter",
    description: "Email signup banner for offers & launches",
    create: () => ({
      id: `sec-${Date.now()}`,
      type: "newsletter",
      title: "Newsletter",
      visible: true,
      backgroundColor: "#F3ECE2",
      textColor: "#222222",
      settings: {
        eyebrow: "THE AMARDEEP JOURNAL",
        heading: "Join Our Royal Edit List",
        highlightWord: "Royal Edit",
        description:
          "Receive early access to bridal launches, festive drops, and styling inspiration.",
        placeholder: "Enter your email address",
        buttonText: "Subscribe"
      }
    })
  },
  {
    type: "store_locator",
    label: "Flagship Store Visit Band",
    description: "Store address, phone & Google Map",
    create: () => ({
      id: `sec-${Date.now()}`,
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
        secondaryText: "Contact Store"
      }
    })
  },
  {
    type: "footer",
    label: "Footer",
    description: "WhatsApp concierge band & store footer",
    create: () => ({
      id: `sec-${Date.now()}`,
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
        conciergeButtonText: "Chat on WhatsApp ↗"
      }
    })
  }
];
