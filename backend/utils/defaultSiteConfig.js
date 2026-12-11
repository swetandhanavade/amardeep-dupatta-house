export const DEFAULT_CATEGORIES = [
  {
    name: "Bridal Dupatta",
    slug: "bridal-dupatta",
    tagline: "Crimson Zari & Wedding Drapes",
    description: "Heirloom red and antique gold Zari, Gota Patti, and hand-embroidered bridal dupattas.",
    image: "/images/red-embroidered-dupatta.jfif",
    displayOrder: 1,
    isActive: true,
    showInHeader: true
  },
  {
    name: "Bandhani",
    slug: "bandhani",
    tagline: "Authentic Gujarati Tie-Dye",
    description: "Vibrant hand-tied Gujarati Bandhani silk and georgette drapes for festive celebrations.",
    image: "/images/magenta-embroidered-dupatta.jfif",
    displayOrder: 2,
    isActive: true,
    showInHeader: true
  },
  {
    name: "Designer Dupatta",
    slug: "designer-dupatta",
    tagline: "Festive & Couture Statements",
    description: "Curated designer dupattas crafted with intricate embroidery and timeless borders.",
    image: "/images/cream-embroidered-dupatta-model.jfif",
    displayOrder: 3,
    isActive: true,
    showInHeader: true
  },
  {
    name: "Floral Dupatta",
    slug: "floral-dupatta",
    tagline: "Featherlight Organza & Resham",
    description: "Delicate floral resham and airy drapes tailored for effortless daytime grace.",
    image: "/images/white-floral-dupatta.jfif",
    displayOrder: 4,
    isActive: true,
    showInHeader: true
  },
  {
    name: "White Embroidery",
    slug: "white-embroidery",
    tagline: "Ivory Chikankari & Grace",
    description: "Timeless ivory and white embroidered dupattas for pujas, daytime events, and summer wear.",
    image: "/images/cream-embroidered-dupatta-model.jfif",
    displayOrder: 5,
    isActive: true,
    showInHeader: true
  },
  {
    name: "Red Net Dupatta",
    slug: "red-net-dupatta",
    tagline: "Sheer Bridal & Festive Borders",
    description: "Classic red net dupattas finished with shimmering zari and scalloped borders.",
    image: "/images/red-embroidered-dupatta.jfif",
    displayOrder: 6,
    isActive: true,
    showInHeader: true
  },
  {
    name: "Party Wear",
    slug: "party-wear",
    tagline: "Evening & Sangeet Sparkle",
    description: "Statement party-wear dupattas designed for receptions, sangeet nights, and celebrations.",
    image: "/images/magenta-embroidered-dupatta.jfif",
    displayOrder: 7,
    isActive: true,
    showInHeader: true
  }
];

export const DEFAULT_SITE_SNAPSHOT = {
  theme: {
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
    faviconUrl: "/favicon.svg"
  },
  businessInfo: {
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
      pinterest: ""
    }
  },
  navigation: {
    announcementBar: {
      enabled: true,
      text: "✦ Free Shipping Across India on Orders Above ₹999 | Cash on Delivery Available ✦",
      link: "/products",
      backgroundColor: "#581118",
      textColor: "#FAF8F5"
    },
    headerLinks: [
      { id: "nav-new", label: "New Arrivals", url: "/products?collection=New%20Arrivals", visible: true, type: "link" },
      { id: "nav-best", label: "Best Sellers", url: "/products?collection=Best%20Sellers", visible: true, type: "link" },
      { id: "nav-fabric", label: "Shop by Fabric", url: "/products", visible: true, type: "mega_fabric" },
      { id: "nav-occasion", label: "Shop by Occasion", url: "/products", visible: true, type: "mega_occasion" },
      { id: "nav-color", label: "Shop by Color", url: "/products", visible: true, type: "mega_color" },
      { id: "nav-all", label: "All Dupattas", url: "/products", visible: true, type: "link" },
      { id: "nav-about", label: "About", url: "/about", visible: true, type: "link" },
      { id: "nav-contact", label: "Contact", url: "/contact", visible: true, type: "link" }
    ],
    footerColumns: [
      {
        id: "col-shop",
        title: "Shop by Edit",
        links: [
          { id: "fl-1", label: "New Arrivals", url: "/products?collection=New%20Arrivals", visible: true },
          { id: "fl-2", label: "Best Sellers", url: "/products?collection=Best%20Sellers", visible: true },
          { id: "fl-3", label: "Banarasi Dupattas", url: "/products?fabric=Banarasi", visible: true },
          { id: "fl-4", label: "Bridal Edit", url: "/products?category=Bridal%20Dupatta", visible: true },
          { id: "fl-5", label: "Bandhani Collection", url: "/products?category=Bandhani", visible: true }
        ]
      },
      {
        id: "col-care",
        title: "Customer Care",
        links: [
          { id: "fc-1", label: "My Account & Orders", url: "/account", visible: true },
          { id: "fc-2", label: "Saved Wishlist", url: "/wishlist", visible: true },
          { id: "fc-3", label: "Shopping Bag", url: "/cart", visible: true },
          { id: "fc-4", label: "Our Heritage Story", url: "/about", visible: true },
          { id: "fc-5", label: "Contact & Store", url: "/contact", visible: true }
        ]
      },
      {
        id: "col-policies",
        title: "Policies",
        links: [
          { id: "fp-1", label: "Shipping Policy", url: "/shipping-policy", visible: true },
          { id: "fp-2", label: "Return & Exchange Policy", url: "/return-policy", visible: true },
          { id: "fp-3", label: "Privacy Policy", url: "/privacy-policy", visible: true },
          { id: "fp-4", label: "Terms & Conditions", url: "/terms-and-conditions", visible: true }
        ]
      }
    ]
  },
  homepageSections: [
    {
      id: "sec-announcement",
      type: "announcement_bar",
      title: "Announcement Bar",
      visible: true,
      backgroundColor: "#581118",
      textColor: "#FAF8F5",
      settings: {
        text: "✦ Free Shipping Across India on Orders Above ₹999 | Cash on Delivery Available ✦",
        link: "/products"
      }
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
        showBag: true
      }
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
            ctaLink: "/products?occasion=Bridal",
            secondaryText: "Explore All Dupattas",
            secondaryLink: "/products",
            image:
              "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796289166/amardeep-dupatta-house/products/j7ldvuymlly2emvbem8s.jpg",
            fallback: "/images/red-embroidered-dupatta.jfif"
          },
          {
            id: "festive",
            eyebrow: "Authentic Artisanal Craft",
            title: "Timeless Bandhani & Festive Silk Drapes",
            highlightWord: "Bandhani",
            subtitle:
              "Celebrate sangeet, mehendi, and festive gatherings with vibrant Gujarati Bandhani and lustrous Banarasi weaves.",
            ctaText: "Shop Festive Edit",
            ctaLink: "/products?category=Bandhani",
            secondaryText: "View Best Sellers",
            secondaryLink: "/products?collection=Best%20Sellers",
            image: "/images/magenta-embroidered-dupatta.jfif",
            fallback: "/images/magenta-embroidered-dupatta.jfif"
          },
          {
            id: "organza",
            eyebrow: "New Arrivals · Ivory & Pastels",
            title: "Featherlight Organza & Floral Elegance",
            highlightWord: "Organza",
            subtitle:
              "Delicate floral resham and Chanderi drapes tailored for effortless grace from daytime pujas to evening soirées.",
            ctaText: "Shop New Arrivals",
            ctaLink: "/products?collection=New%20Arrivals",
            secondaryText: "Shop Ivory Edit",
            secondaryLink: "/products?color=Ivory",
            image:
              "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796288251/amardeep-dupatta-house/products/hfggokehybucbpjoeipy.jpg",
            fallback: "/images/cream-embroidered-dupatta-model.jfif"
          }
        ]
      }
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
        items: [
          {
            name: "Banarasi",
            tagline: "Katan Silk & Zari",
            query: "/products?fabric=Banarasi",
            image: "/images/red-embroidered-dupatta.jfif",
            fallback: "/images/red-embroidered-dupatta.jfif"
          },
          {
            name: "Phulkari",
            tagline: "Handcrafted Floral",
            query: "/products?fabric=Phulkari",
            image: "/images/magenta-embroidered-dupatta.jfif",
            fallback: "/images/magenta-embroidered-dupatta.jfif"
          },
          {
            name: "Bandhani",
            tagline: "Authentic Tie-Dye",
            query: "/products?category=Bandhani",
            image: "/images/magenta-embroidered-dupatta.jfif",
            fallback: "/images/magenta-embroidered-dupatta.jfif"
          },
          {
            name: "Organza",
            tagline: "Sheer Grace",
            query: "/products?fabric=Organza",
            image: "/images/white-floral-dupatta.jfif",
            fallback: "/images/white-floral-dupatta.jfif"
          },
          {
            name: "Bridal Dupattas",
            tagline: "Red & Gold Heirlooms",
            query: "/products?category=Bridal%20Dupatta",
            image: "/images/red-embroidered-dupatta.jfif",
            fallback: "/images/red-embroidered-dupatta.jfif"
          },
          {
            name: "Chanderi & Cotton",
            tagline: "Everyday Elegance",
            query: "/products?fabric=Chanderi",
            image: "/images/cream-embroidered-dupatta-model.jfif",
            fallback: "/images/cream-embroidered-dupatta-model.jfif"
          }
        ]
      }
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
        limit: 4
      }
    },
    {
      id: "sec-new-arrivals",
      type: "new_arrivals",
      title: "New Arrivals",
      visible: false,
      backgroundColor: "",
      textColor: "#222222",
      settings: {
        eyebrow: "FRESH FROM THE LOOM",
        heading: "New Arrivals",
        highlightWord: "Arrivals",
        description: "Latest bridal, festive, and handloom dupattas added to our Surat boutique.",
        ctaText: "View All New Arrivals →",
        ctaLink: "/products?collection=New%20Arrivals",
        limit: 4
      }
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
        description: "Tap a shade below to preview matching dupattas from our collection.",
        limit: 4
      }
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
            ctaLink: "/products?occasion=Bridal",
            image: "/images/red-embroidered-dupatta.jfif",
            theme: "dark"
          },
          {
            eyebrow: "EFFORTLESS GRACE",
            heading: "Everyday Comfort Cottons",
            description:
              "Breathable Chanderi, cotton, and subtle floral embroidery designed for all-day Indian elegance.",
            ctaText: "Shop Daily Wear",
            ctaLink: "/products?fabric=Cotton",
            image: "/images/white-floral-dupatta.jfif",
            theme: "light"
          }
        ]
      }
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
            description: "Curated directly from master weavers & heritage karigars."
          },
          {
            icon: "Truck",
            title: "Pan-India Delivery",
            description: "Free shipping on orders above ₹999 with Cash on Delivery."
          },
          {
            icon: "RotateCcw",
            title: "Easy Returns",
            description: "Hassle-free 7-day return & exchange assurance."
          },
          {
            icon: "ShieldCheck",
            title: "Decades of Trust",
            description: "Serving Indian families from Kashi Market, Surat since generations."
          }
        ]
      }
    },
    {
      id: "sec-about",
      type: "about_us",
      title: "About Us Section",
      visible: false,
      backgroundColor: "#F3ECE2",
      textColor: "#222222",
      settings: {
        eyebrow: "OUR HERITAGE STORY",
        heading: "Tradition, thoughtfully reimagined.",
        highlightWord: "reimagined.",
        description:
          "From our flagship boutique at Kashi Market, Ring Road, Surat, we curate authentic Banarasi zari, hand-tied Bandhani, Phulkari, Chanderi, and bridal embroidered dupattas.",
        image: "/images/cream-embroidered-dupatta-model.jfif",
        ctaText: "Read Our Story",
        ctaLink: "/about",
        secondaryText: "Visit Our Surat Store",
        secondaryLink: "/contact"
      }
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
            image:
              "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796289063/amardeep-dupatta-house/products/lntphwj8atrshk1gxyj3.jpg",
            fallback: "/images/red-embroidered-dupatta.jfif",
            link: "/products?category=Bridal%20Dupatta"
          },
          {
            title: "Bandhani Festive Heritage",
            tag: "Gujarati Craft",
            image: "/images/magenta-embroidered-dupatta.jfif",
            fallback: "/images/magenta-embroidered-dupatta.jfif",
            link: "/products?category=Bandhani"
          },
          {
            title: "Ivory Resham Grace",
            tag: "Daytime Floral",
            image:
              "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796288590/amardeep-dupatta-house/products/olfivd7abdzzy18aldil.jpg",
            fallback: "/images/cream-embroidered-dupatta-model.jfif",
            link: "/products?color=Ivory"
          },
          {
            title: "Rani Phulkari Statement",
            tag: "Party Wear",
            image:
              "https://res.cloudinary.com/ecwe1pgq/image/upload/v1796288626/amardeep-dupatta-house/products/gi7yp1phfjklekfqfynx.jpg",
            fallback: "/images/magenta-embroidered-dupatta.jfif",
            link: "/products?category=Party%20Wear"
          }
        ]
      }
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
            rating: 5
          },
          {
            quote:
              "The Bandhani silk dupatta has such rich colourfast dye and soft drape. Amardeep Dupatta House is my go-to boutique for festive gifting.",
            author: "Meera Patel",
            city: "Ahmedabad, Gujarat",
            rating: 5
          },
          {
            quote:
              "Bought three ivory floral and Chanderi dupattas for summer ceremonies. Authentic handloom feel and seamless Cash on Delivery experience.",
            author: "Ritu Malhotra",
            city: "New Delhi",
            rating: 5
          }
        ]
      }
    },
    {
      id: "sec-newsletter",
      type: "newsletter",
      title: "Newsletter",
      visible: false,
      backgroundColor: "#F3ECE2",
      textColor: "#222222",
      settings: {
        eyebrow: "THE AMARDEEP JOURNAL",
        heading: "Join Our Royal Edit List",
        highlightWord: "Royal Edit",
        description:
          "Receive early access to bridal launches, festive Bandhani drops, and styling inspiration from Surat.",
        placeholder: "Enter your email address",
        buttonText: "Subscribe"
      }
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
        secondaryText: "Contact Store"
      }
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
        conciergeButtonText: "Chat on WhatsApp ↗"
      }
    }
  ]
};

export const DEFAULT_CONTENT_PAGES = [
  {
    slug: "about",
    title: "Tradition, thoughtfully reimagined.",
    eyebrow: "A LOVE FOR INDIAN TEXTILES",
    subtitle:
      "Amardeep Dupatta House celebrates the colour, craft, and character of Indian ethnic wear from our flagship boutique at Kashi Market, Ring Road, Surat.",
    heroImage: "/images/cream-embroidered-dupatta-model.jfif",
    content:
      "Amardeep Dupatta House celebrates the colour, craft, and character of Indian ethnic wear. From our flagship boutique at Kashi Market, Ring Road, Surat, we curate authentic Banarasi zari, hand-tied Bandhani, Phulkari, Chanderi, and bridal embroidered dupattas for weddings, festivals, and everyday elegance.\n\nOur purpose is simple: help you discover a drape that feels unmistakably yours, backed by decades of textile trust and warm personal styling assistance at every step.",
    sections: [],
    highlights: [
      {
        icon: "Award",
        title: "Authentic Craftsmanship",
        description:
          "Every weave is inspected for fine threadwork, rich colour fastness, and graceful 2.5-meter drape proportions."
      },
      {
        icon: "Sparkles",
        title: "Curated Bridal & Festive Edits",
        description:
          "From royal sindoori bridal borders to featherlight organza florals, find pieces tailored for every ceremony."
      },
      {
        icon: "MapPin",
        title: "Surat Heritage, Pan-India Reach",
        description:
          "Rooted in Kashi Market, Surat with fast Pan-India dispatch, Free Shipping above ₹999, and Cash on Delivery."
      }
    ],
    isPublished: true
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    eyebrow: "CUSTOMER TRUST & DATA CARE",
    subtitle: "How Amardeep Dupatta House collects, uses, and protects your personal information.",
    sections: [
      {
        heading: "Information We Collect",
        body: "When you browse, create an account, or place an order with Amardeep Dupatta House, we collect essential contact and delivery details such as your name, email address, phone number, and shipping address to process and deliver your order."
      },
      {
        heading: "How We Use Your Information",
        body: "Your information is used strictly to fulfill orders, provide order updates, assist with customer care inquiries, and—if subscribed—share curated festive launch announcements."
      },
      {
        heading: "Data Security",
        body: "Account passwords are encrypted and stored securely. We never sell or rent your personal data to third parties."
      }
    ],
    isPublished: true
  },
  {
    slug: "terms-and-conditions",
    title: "Terms & Conditions",
    eyebrow: "STORE GUIDELINES",
    subtitle: "Terms governing purchases and use of the Amardeep Dupatta House online storefront.",
    sections: [
      {
        heading: "Product Authenticity & Colours",
        body: "Many of our dupattas are handcrafted by skilled artisans using traditional dyeing and weaving methods. Subtle variations in weave or motif are a hallmark of authentic craftsmanship. Screen brightness may cause minor colour differences."
      },
      {
        heading: "Pricing & Availability",
        body: "All prices are listed in Indian Rupees (INR). We reserve the right to update product pricing, discounts, and stock availability without prior notice."
      },
      {
        heading: "Order Acceptance",
        body: "Orders are subject to stock verification and confirmation. In the rare event an item becomes unavailable, our Surat team will contact you promptly."
      }
    ],
    isPublished: true
  },
  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    eyebrow: "PAN-INDIA DISPATCH FROM SURAT",
    subtitle: "Dispatch timelines, delivery estimates, and free shipping details across India.",
    sections: [
      {
        heading: "Dispatch Time",
        body: "All ready-to-ship orders are carefully inspected, steamed, and dispatched from Kashi Market, Surat within 24–48 business hours."
      },
      {
        heading: "Shipping Charges",
        body: "We offer Free Pan-India Shipping on orders above ₹999. Standard delivery across metro cities typically takes 3–5 business days, and 5–7 business days for other serviceable pincodes."
      },
      {
        heading: "Cash on Delivery",
        body: "Cash on Delivery (COD) is available across most Indian pincodes. Please keep the exact invoice amount ready at delivery."
      }
    ],
    isPublished: true
  },
  {
    slug: "return-policy",
    title: "Return & Exchange Policy",
    eyebrow: "HASSLE-FREE 7-DAY ASSURANCE",
    subtitle: "Clear and fair guidelines for returns and exchanges on eligible dupattas.",
    sections: [
      {
        heading: "7-Day Return Window",
        body: "We offer a 7-day return or exchange window from the date of delivery for unused, unwashed dupattas with all original tags and packaging intact."
      },
      {
        heading: "How to Initiate a Return",
        body: "Contact our Surat support team on WhatsApp or phone (+91 86963 86967) with your Order ID and unboxing/item photos for quick verification."
      },
      {
        heading: "Non-Returnable Items",
        body: "Custom-altered pieces, items showing signs of wear or perfume, or items without original tags are not eligible for return."
      }
    ],
    isPublished: true
  }
];
