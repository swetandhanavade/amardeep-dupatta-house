import "./Checkout.css";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useStore } from "../context/StoreContext";
export default function Checkout() {
 const {cart,cartTotal,setCart,user}=useStore(); const navigate=useNavigate();
 const [form,setForm]=useState({customerName:user?.name||"",email:user?.email||"",phone:user?.phone||"",address:"",city:"",pincode:""});
 const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 const change=e=>setForm({...form,[e.target.name]:e.target.value});
 const submit=async e=>{e.preventDefault();setError("");setBusy(true);try{const r=await api.post("/orders",{...form,items:cart.map(p=>({product:p._id,quantity:p.quantity}))});setCart([]);navigate("/order-success",{state:{orderId:r.data.order._id}});}catch(e){setError(e.response?.data?.message||"Unable to place order. Please try again.");}finally{setBusy(false);}};
 if(!cart.length)return <div className="empty-state"><h2>Your bag is empty.</h2><button className="btn btn-dark" onClick={()=>navigate("/products")}>SHOP COLLECTION</button></div>;
 return <main className="container section-pad checkout-page"><span className="eyebrow">ALMOST YOURS</span><h1>Delivery details</h1><div className="checkout-layout"><form className="checkout-form" onSubmit={submit}><h3>Where should we send your order?</h3>{[["customerName","Full name"],["email","Email address"],["phone","Phone number"],["address","Full delivery address"],["city","City"],["pincode","PIN code"]].map(([name,label])=><label key={name}>{label}<input required name={name} value={form[name]} onChange={change} type={name==="email"?"email":"text"}/></label>)}<div className="payment-choice"><b>Payment method</b><p>Cash on Delivery / Manual confirmation</p></div>{error&&<p className="error-text">{error}</p>}<button disabled={busy} className="btn btn-dark full-btn">{busy?"PLACING ORDER...": "PLACE ORDER · ₹"+cartTotal.toLocaleString("en-IN")}</button></form><aside className="cart-summary"><h3>Your order</h3>{cart.map(p=><div key={p._id}><span>{p.name} × {p.quantity}</span><b>₹{(p.price*p.quantity).toLocaleString("en-IN")}</b></div>)}<hr/><div className="summary-total"><b>Total</b><b>₹{cartTotal.toLocaleString("en-IN")}</b></div></aside></div></main>;
}
