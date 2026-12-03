
import "./Home.css";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone } from "lucide-react";
import api from "../api";
import ProductCard from "../components/ProductCard";

const images = {
  red: "/images/red-embroidered-dupatta.jfif",
  bandhani: "/images/bandhani-dupatta-model.jfif",
  cream: "/images/cream-embroidered-dupatta-model.jfif",
  magenta: "/images/magenta-embroidered-dupatta.jfif",
  white: "/images/white-floral-dupatta.jfif",
  net: "/images/red-net-dupatta.jfif"
};

const fallback = [
  {
    _id: "demo1",
    name: "Royal Red Bridal Embroidered Dupatta",
    category: "Bridal Dupatta",
    price: 2499,
    compareAtPrice: 3499,
    image: images.red
  },
  {
    _id: "demo2",
    name: "Traditional Bandhani Designer Dupatta",
    category: "Bandhani",
    price: 1499,
    compareAtPrice: 1999,
    image: images.bandhani
  },
  {
    _id: "demo3",
    name: "Cream Floral Embroidered Dupatta",
    category: "Designer Dupatta",
    price: 1899,
    compareAtPrice: 2499,
    image: images.cream
  },
  {
    _id: "demo4",
    name: "Magenta Party Wear Dupatta",
    category: "Party Wear",
    price: 1999,
    compareAtPrice: 2799,
    image: images.magenta
  }
];

const collections = [
  [
    "Bridal Dupatta",
    images.red,
    "Rich red fabric with detailed traditional embroidery, ideal for weddings and festive occasions."
  ],
  [
    "Bandhani Dupatta",
    images.bandhani,
    "A colourful traditional Bandhani design for celebrations and everyday ethnic styling."
  ],
  [
    "Floral Dupatta",
    images.cream,
    "Soft ivory tones with delicate floral work for an elegant, graceful look."
  ],
  [
    "White Embroidery",
    images.white,
    "Light-coloured embroidered styling with subtle details and a timeless finish."
  ],
  [
    "Red Net Dupatta",
    images.net,
    "A sheer red festive drape with an embellished border for special occasions."
  ],
  [
    "Party Wear",
    images.magenta,
    "A vibrant magenta statement dupatta with decorative detailing for celebrations."
  ]
];

// NORMALIZE COLLECTION
const normalizeCollection = (value) =>
  String(value || "").trim().toLowerCase();

// REUSABLE COLLECTION PRODUCT SECTION
function CollectionProducts({
  title,
  subtitle,
  products,
  collection
}) {
  return (
    <section className="products-section section-pad">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{subtitle}</span>

          <h2>
            {title}
          </h2>
        </div>

        <Link
          className="text-link"
          to={`/products?collection=${encodeURIComponent(collection)}`}
        >
          VIEW ALL ↗
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="product-grid">
          {products.slice(0, 4).map((p) => (
            <ProductCard
              key={p._id}
              product={p}
            />
          ))}
        </div>
      ) : (
        <p className="collection-empty">
          No products available in {collection} yet.
        </p>
      )}
    </section>
  );
}

export default function Home() {
  const [products, setProducts] = useState(fallback);
  const [loading, setLoading] = useState(true);

  // LOAD PRODUCTS
  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const response = await api.get("/products");

        if (active) {
          const fetchedProducts = response.data?.products || [];

          setProducts(fetchedProducts);
        }
      } catch (error) {
        console.error("Unable to load products:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  // IMAGE FALLBACK
  const safeImage = (e, fallbackSrc = images.red) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = fallbackSrc;
  };

  // ACTIVE PRODUCTS ONLY
  const activeProducts = products.filter(
    (product) => product.isActive !== false
  );

  // ONLY NEW ARRIVALS
  const newArrivals = activeProducts.filter(
    (product) =>
      normalizeCollection(product.collection) === "new arrivals"
  );

  // ONLY BEST SELLERS
  const bestSellers = activeProducts.filter(
    (product) =>
      normalizeCollection(product.collection) === "best sellers"
  );

  // ALL ACTIVE PRODUCTS
  const allProducts = activeProducts;

  return (
    <main>

      {/* HERO SECTION */}

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            THE HERITAGE EDIT · AMARDEEP
          </span>

          <h1>
            Elegance in <i>every drape,</i>
            <br />
            beauty in every thread.
          </h1>

          <div className="ornament">
            ───── ◆ ─────
          </div>

          <p>
            Discover the beauty of Indian dupattas. From traditional
            Bandhani to luxurious bridal embroidery, find the perfect
            drape for every beautiful occasion.
          </p>

          <div className="hero-buttons">
            <Link className="btn btn-gold" to="/products">
              EXPLORE COLLECTION ↗
            </Link>

            <Link className="btn btn-outline" to="/contact">
              CONTACT US
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <b>Traditional</b>
              <small>INDIAN CRAFT</small>
            </div>

            <div>
              <b>Premium</b>
              <small>DESIGNER COLLECTION</small>
            </div>

            <div>
              <b>Pan-India</b>
              <small>DELIVERY</small>
            </div>
          </div>
        </div>

        <div className="hero-gallery">
          <Link
            to="/products?category=Bridal%20Dupatta"
            className="hero-image hero-small"
          >
            <img
              src={images.red}
              alt="Red bridal embroidered dupatta"
              onError={(e) => safeImage(e, images.magenta)}
            />

            <span>BRIDAL EDIT</span>
          </Link>

          <Link
            to="/products?category=Bandhani"
            className="hero-image hero-large"
          >
            <img
              src={images.bandhani}
              alt="Traditional Bandhani dupatta"
              onError={(e) => safeImage(e, images.cream)}
            />

            <span>THE SIGNATURE EDIT</span>
          </Link>

          <Link
            to="/products?category=Designer%20Dupatta"
            className="hero-image hero-small"
          >
            <img
              src={images.cream}
              alt="Cream floral designer dupatta"
              onError={(e) => safeImage(e, images.white)}
            />

            <span>FLORAL COLLECTION</span>
          </Link>
        </div>
      </section>

      {/* MARQUEE */}

      <div className="marquee">
        <div>
          Bridal Dupattas ✦ Bandhani Collection ✦ Floral Embroidery
          ✦ Designer Dupattas ✦ Party Wear ✦ Traditional Elegance ✦
        </div>
      </div>

      {/* CATEGORY COLLECTIONS */}

      <section className="weave-section section-pad">
        <span className="eyebrow">
          EXPLORE OUR COLLECTIONS
        </span>

        <h2>
          Every occasion,
          <br />
          <i>a beautiful drape.</i>
        </h2>

        <p className="section-intro">
          Explore our beautiful collection of traditional, designer
          and embroidered dupattas. Choose a collection to explore
          its designs and details.
        </p>

        <div className="collection-grid">
          {collections.map(([name, image]) => (
            <Link
              to={`/products?category=${encodeURIComponent(name)}`}
              className="collection-tile"
              key={name}
            >
              <img
                src={image}
                alt={name}
                loading="lazy"
                onError={(e) => safeImage(e)}
              />

              <span>{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* COLLECTION PROMOTION CARDS */}

      <section className="home-edits section-pad container">

        <div className="edit-card">
          <span className="eyebrow">
            JUST ARRIVED
          </span>

          <h2>
            New <i>Arrivals</i>
          </h2>

          <p>
            Discover the latest additions to our dupatta collection.
          </p>

          <Link
            className="btn btn-dark"
            to="/products?collection=New%20Arrivals"
          >
            EXPLORE NEW ARRIVALS ↗
          </Link>
        </div>

        <div className="edit-card edit-card-gold">
          <span className="eyebrow">
            CUSTOMER FAVOURITES
          </span>

          <h2>
            Best <i>Sellers</i>
          </h2>

          <p>
            Shop the most-loved designs from Amardeep Dupatta House.
          </p>

          <Link
            className="btn btn-dark"
            to="/products?collection=Best%20Sellers"
          >
            SHOP BEST SELLERS ↗
          </Link>
        </div>

      </section>

      {/* NEW ARRIVALS SECTION */}

      {!loading && (
        <CollectionProducts
          title={<>New <i>Arrivals</i></>}
          subtitle="JUST ARRIVED"
          collection="New Arrivals"
          products={newArrivals}
        />
      )}

      {/* BEST SELLERS SECTION */}

      {!loading && (
        <CollectionProducts
          title={<>Best <i>Sellers</i></>}
          subtitle="CUSTOMER FAVOURITES"
          collection="Best Sellers"
          products={bestSellers}
        />
      )}

      {/* ALL PRODUCTS SECTION */}

      <section className="products-section section-pad">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              HANDPICKED FOR YOU
            </span>

            <h2>
              Beautiful dupattas for
              <i> every celebration.</i>
            </h2>
          </div>

          <Link className="text-link" to="/products">
            VIEW ALL COLLECTIONS ↗
          </Link>
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : allProducts.length > 0 ? (
          <div className="product-grid">
            {allProducts.slice(0, 4).map((p) => (
              <ProductCard
                key={p._id}
                product={p}
              />
            ))}
          </div>
        ) : (
          <p>No products available currently.</p>
        )}
      </section>

      {/* OUR STORY */}

      <section className="story-band">
        <Link
          to="/products?category=Bridal%20Dupatta"
          className="story-image"
        >
          <img
            src={images.net}
            alt="Red bridal net dupatta"
            loading="lazy"
            onError={(e) => safeImage(e, images.red)}
          />
        </Link>

        <div className="story-copy">
          <span className="eyebrow">
            OUR CRAFT, OUR HERITAGE
          </span>

          <h2>
            Crafted with
            <br />
            <i>love & tradition.</i>
          </h2>

          <p>
            At Amardeep Dupatta House, every dupatta represents the
            beauty of Indian tradition. From intricate embroidery
            to elegant floral patterns, discover collections created
            for your special moments.
          </p>

          <Link className="btn btn-dark" to="/about">
            DISCOVER OUR STORY ↗
          </Link>
        </div>
      </section>

      {/* STORE LOCATION */}

      <section className="store-location section-pad container">
        <div className="location-copy">
          <span className="eyebrow">
            VISIT OUR STORE
          </span>

          <h2>
            Find us in <i>Surat.</i>
          </h2>

          <p>
            <MapPin size={17} />
            Kashi Market, Ring Road, Surat, Gujarat, India
          </p>

          <p>
            <Phone size={16} />
            +91 86963 86967
          </p>

          <div className="hero-buttons">
            <a
              className="btn btn-dark"
              href="https://www.google.com/maps/search/?api=1&query=Kashi+Market+Ring+Road+Surat+Gujarat+India"
              target="_blank"
              rel="noreferrer"
            >
              GET DIRECTIONS ↗
            </a>

            <Link className="btn btn-outline-light" to="/contact">
              CONTACT US
            </Link>
          </div>
        </div>

        <div className="location-map">
          <iframe
            title="Amardeep Dupatta House location – Kashi Market Surat"
            src="https://www.google.com/maps?q=Kashi%20Market%2C%20Ring%20Road%2C%20Surat%2C%20Gujarat%2C%20India&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      {/* SERVICE STRIP */}

      <section className="service-strip">
        <div>
          ✧ <b>Pan-India Shipping</b>
          <small>Delivered to your doorstep</small>
        </div>

        <div>
          ✧ <b>Premium Collection</b>
          <small>Beautiful traditional designs</small>
        </div>

        <div>
          ✧ <b>Secure Checkout</b>
          <small>Shop with confidence</small>
        </div>

        <div>
          ✧ <b>Customer Support</b>
          <small>Here to help you choose</small>
        </div>
      </section>

    </main>
  );
}
