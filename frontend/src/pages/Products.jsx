import "./Products.css";
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import ProductCard from "../components/ProductCard";

export default function Products() {
  const [params] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(params.get("category") || "");
  const [sort, setSort] = useState("newest");
  const search = params.get("search") || "";
  const collection = params.get("collection") || "";

  useEffect(() => { setCategory(params.get("category") || ""); }, [params]);
  useEffect(() => {
    setLoading(true);
    const query = { category, search };
    if (collection === "Best Sellers" || collection === "New Arrivals") query.collection = collection;
    api.get("/products", { params: query }).then(r => setProducts(r.data.products || [])).catch(() => setProducts([])).finally(() => setLoading(false));
  }, [category, search, collection]);

  const visible = [...products].sort((a,b) => sort === "low" ? a.price-b.price : sort === "high" ? b.price-a.price : new Date(b.createdAt || 0)-new Date(a.createdAt || 0));
  const title = search ? `Search: ${search}` : collection || category || "All Collections";
  return <main className="catalog-page section-pad container">
    <div className="catalog-heading"><span className="eyebrow">AMARDEEP DUPATTA HOUSE</span><h1>{title}</h1><p>{collection === "Best Sellers" ? "Our most-loved designs, selected by customers." : collection === "New Arrivals" ? "Fresh designs and the latest additions to our collection." : "Explore traditional, designer and embroidered dupattas."}</p></div>
    <div className="catalog-toolbar"><div className="category-filters">{["","Bridal Dupatta","Bandhani","Designer Dupatta","Floral Dupatta","White Embroidery","Red Net Dupatta","Party Wear"].map(c=><button className={category===c?"active":""} key={c||"all"} onClick={()=>setCategory(c)}>{c||"ALL"}</button>)}</div><select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Sort: Newest</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select></div>
    {loading ? <p className="notice">Loading collection...</p> : visible.length ? <div className="product-grid">{visible.map(p=><ProductCard key={p._id} product={p}/>)}</div> : <div className="empty-state"><h2>No pieces found just yet</h2><p>{collection === "Best Sellers" ? "Mark products as Featured in the admin panel to show them here." : "Try another category or explore all collections."}</p></div>}
    <section className="more-collections"><span className="eyebrow">KEEP EXPLORING</span><h2>More beautiful <i>collections.</i></h2><div><a href="/products?collection=New%20Arrivals">New Arrivals ↗</a><a href="/products?collection=Best%20Sellers">Best Sellers ↗</a><a href="/products">All Collections ↗</a></div></section>
  </main>;
}
