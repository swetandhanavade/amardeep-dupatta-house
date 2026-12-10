import "./OrderSuccess.css";
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

export default function OrderSuccess() {
  const id = useLocation().state?.orderId;

  return (
    <main className="container section-pad">
      <div className="empty-state success-page">
        <CheckCircle2 size={48} style={{ color: "#1E6B42" }} />
        <span className="eyebrow">THANK YOU FOR CHOOSING AMARDEEP</span>
        <h1>Your order is received</h1>
        <p>
          Our Surat boutique team will verify your delivery details and dispatch
          your handcrafted dupatta shortly.
        </p>
        {id && <p className="order-id">Order reference: {id}</p>}
        <Link className="btn btn-dark" to="/products">
          Continue Exploring
        </Link>
      </div>
    </main>
  );
}
