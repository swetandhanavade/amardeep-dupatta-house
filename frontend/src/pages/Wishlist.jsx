import "./Wishlist.css";
import React from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
export default function Wishlist(){const {wishlist}=useStore();return <main className="container section-pad"><span className="eyebrow">YOUR SAVED PIECES</span><h1>Wishlist</h1>{wishlist.length?<div className="product-grid">{wishlist.map(p=><ProductCard key={p._id} product={p}/>)}</div>:<div className="empty-state"><h2>No saved pieces yet.</h2><Link className="btn btn-dark" to="/products">DISCOVER THE COLLECTION</Link></div>}</main>}
