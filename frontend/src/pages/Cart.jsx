import "./Cart.css";
import React from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
export default function Cart() {
 const {cart,cartTotal,updateQuantity,removeFromCart}=useStore();
 return <main className="container section-pad cart-page"><span className="eyebrow">YOUR SELECTION</span><h1>Shopping bag</h1>{!cart.length?<div className="empty-state"><h2>Your bag is waiting for something beautiful.</h2><Link className="btn btn-dark" to="/products">EXPLORE COLLECTION</Link></div>:<div className="cart-layout"><div>{cart.map(p=><div className="cart-item" key={p._id}><img src={imageUrl(p.image)} alt={p.name}/><div className="cart-item-info"><Link to={`/product/${p._id}`}>{p.name}</Link><span>{p.category}</span><b>₹{p.price.toLocaleString("en-IN")}</b><div className="quantity"><button onClick={()=>updateQuantity(p._id,p.quantity-1)}><Minus size={14}/></button><span>{p.quantity}</span><button onClick={()=>updateQuantity(p._id,p.quantity+1)}><Plus size={14}/></button><button className="remove" onClick={()=>removeFromCart(p._id)}><Trash2 size={15}/> Remove</button></div></div></div>)}</div><aside className="cart-summary"><h3>Order summary</h3><div><span>Subtotal</span><b>₹{cartTotal.toLocaleString("en-IN")}</b></div><div><span>Shipping</span><span>Calculated at checkout</span></div><hr/><div className="summary-total"><b>Total</b><b>₹{cartTotal.toLocaleString("en-IN")}</b></div><Link className="btn btn-gold full-btn" to="/checkout">PROCEED TO CHECKOUT ↗</Link><p>Need help choosing? <a href="https://wa.me/918696386967">Chat with our concierge</a></p></aside></div>}</main>;
}
