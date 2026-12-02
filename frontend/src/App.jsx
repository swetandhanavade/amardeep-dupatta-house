
import React, { useEffect } from "react";

import {
  Routes,
  Route,
  useLocation,
  Navigate
} from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import Account from "./pages/Account";
import Wishlist from "./pages/Wishlist";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";

import About from "./pages/About";
import Contact from "./pages/Contact";

// SCROLL TO TOP
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto"
    });
  }, [pathname]);

  return null;
}

export default function App() {
  const location = useLocation();

  // HIDE CUSTOMER HEADER AND FOOTER ON ADMIN PAGES
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <>
      <ScrollToTop />

      {/* CUSTOMER HEADER */}
      {!isAdmin && <Header />}

      <Routes>

        {/* HOME */}
        <Route
          path="/"
          element={<Home />}
        />

        {/* COLLECTIONS */}
        <Route
          path="/collections"
          element={<Products />}
        />

        {/* CATEGORY COLLECTION */}
        <Route
          path="/collections/:category"
          element={<Products />}
        />

        {/* ALL PRODUCTS */}
        <Route
          path="/products"
          element={<Products />}
        />

        {/* NEW ARRIVALS */}
        <Route
          path="/new-arrivals"
          element={<Products />}
        />

        {/* BEST SELLERS */}
        <Route
          path="/best-sellers"
          element={<Products />}
        />

        {/* PRODUCT DETAILS - SEO FRIENDLY URL */}
        <Route
          path="/product/:slug"
          element={<ProductDetails />}
        />

        {/* CART */}
        <Route
          path="/cart"
          element={<Cart />}
        />

        {/* CHECKOUT */}
        <Route
          path="/checkout"
          element={<Checkout />}
        />

        {/* ORDER SUCCESS */}
        <Route
          path="/order-success"
          element={<OrderSuccess />}
        />

        {/* CUSTOMER ACCOUNT */}
        <Route
          path="/account"
          element={<Account />}
        />

        {/* CUSTOMER LOGIN */}
        <Route
          path="/login"
          element={<Navigate to="/account" replace />}
        />

        {/* CUSTOMER REGISTER */}
        <Route
          path="/register"
          element={<Navigate to="/account" replace />}
        />

        {/* WISHLIST */}
        <Route
          path="/wishlist"
          element={<Wishlist />}
        />

        {/* ABOUT */}
        <Route
          path="/about"
          element={<About />}
        />

        {/* CONTACT */}
        <Route
          path="/contact"
          element={<Contact />}
        />

        {/* ADMIN LOGIN */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin/*"
          element={<Admin />}
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <main className="empty-state">

              <h1>Page not found</h1>

              <a
                href="/"
                className="btn btn-dark"
              >
                Return home
              </a>

            </main>
          }
        />

      </Routes>

      {/* CUSTOMER FOOTER */}
      {!isAdmin && <Footer />}

    </>
  );
}
