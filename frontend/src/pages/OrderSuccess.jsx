import "./OrderSuccess.css";
import React from "react";
import { Link, useLocation } from "react-router-dom";
export default function OrderSuccess(){const id=useLocation().state?.orderId;return <main className="empty-state success-page"><span className="eyebrow">THANK YOU FOR CHOOSING AMARDEEP</span><h1>Your order is received.</h1><p>Our team will contact you to confirm delivery details.</p>{id&&<p className="order-id">Order reference: {id}</p>}<Link className="btn btn-dark" to="/products">CONTINUE EXPLORING</Link></main>}
