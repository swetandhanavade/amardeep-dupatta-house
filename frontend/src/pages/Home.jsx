import "./Home.css";
import React, { useEffect, useMemo, useState } from "react";

import api from "../api";
import SectionRenderer from "../components/sections/SectionRenderer";
import { useSiteConfig } from "../context/SiteConfigContext";
import { FALLBACK_PRODUCTS } from "../utils/productHelpers";

export default function Home() {
  const { homepageSections } = useSiteConfig();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get("/products")
      .then((res) => {
        if (!active) return;
        const fetched = res.data?.products || [];
        setProducts(fetched.length > 0 ? fetched : FALLBACK_PRODUCTS);
      })
      .catch(() => {
        if (active) setProducts(FALLBACK_PRODUCTS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive !== false),
    [products]
  );

  return (
    <main>
      {homepageSections.map((section) => (
        <SectionRenderer
          key={section.id}
          section={section}
          activeProducts={activeProducts}
          loadingProducts={loading}
        />
      ))}
    </main>
  );
}
