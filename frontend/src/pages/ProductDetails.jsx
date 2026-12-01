import "./ProductDetails.css";
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import ProductCard from "../components/ProductCard";
import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
export default function ProductDetails() {
  const { id } = useParams(); const [product,setProduct]=useState(null); const [related,setRelated]=useState([]); const [error,setError]=useState("");
  const { addToCart,wishlist,toggleWishlist }=useStore();
  useEffect(()=>{setProduct(null); setError(""); api.get(`/products/${id}`).then(r=>{setProduct(r.data.product); api.get("/products",{params:{category:r.data.product.category}}).then(list=>setRelated((list.data.products||[]).filter(p=>p._id!==id).slice(0,4))).catch(()=>setRelated([]));}).catch(()=>setError("This product could not be found."));},[id]);
  if(error)return <div className="empty-state"><h2>{error}</h2></div>;
  if(!product)return <div className="notice">Loading product...</div>;
  return <>
    <main className="detail-page container section-pad"><div className="detail-image"><img src={imageUrl(product.image)} alt={product.name}/></div><div className="detail-copy"><span className="eyebrow">{product.category} · AMARDEEP EDIT</span><h1>{product.name}</h1><div className="price detail-price">₹{product.price.toLocaleString("en-IN")} {product.compareAtPrice>product.price&&<del>₹{product.compareAtPrice.toLocaleString("en-IN")}</del>}</div><p>{product.description || "A thoughtfully selected piece celebrating the beauty of Indian textile traditions. Perfect for festive moments, celebrations and gifting."}</p>{product.fabric&&<p><b>Fabric:</b> {product.fabric}</p>}<p><b>Availability:</b> {product.stock>0?"In stock":"Contact us for availability"}</p><div className="detail-actions"><button className="btn btn-dark" disabled={product.stock<1} onClick={()=>addToCart(product)}><ShoppingBag size={17}/> ADD TO BAG</button><button className="btn btn-outline-light" onClick={()=>toggleWishlist(product)}><Heart size={17} fill={wishlist.some(x=>x._id===product._id)?"currentColor":"none"}/> SAVE</button></div><div className="detail-note">✧ Secure checkout &nbsp; · &nbsp; Pan-India delivery &nbsp; · &nbsp; Personal assistance</div></div></main>
    {related.length>0 && <section className="products-section section-pad container"><div className="section-heading"><div><span className="eyebrow">YOU MAY ALSO LIKE</span><h2>Explore more <i>collections.</i></h2></div><Link className="text-link" to="/products">VIEW ALL COLLECTIONS ↗</Link></div><div className="product-grid">{related.map(item=><ProductCard key={item._id} product={item}/>)}</div></section>}
  </>;

}
