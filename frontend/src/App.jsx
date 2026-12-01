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

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  const location = useLocation();

  // Hide customer header and footer on all admin pages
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

        {/* CATEGORY COLLECTION URL */}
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
          element={
            <Navigate
              to="/products?collection=New%20Arrivals"
              replace
            />
          }
        />

        {/* BEST SELLERS */}
        <Route
          path="/best-sellers"
          element={
            <Navigate
              to="/products?collection=Best%20Sellers"
              replace
            />
          }
        />

        {/* PRODUCT DETAILS */}
        <Route
          path="/product/:id"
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

        {/* ================================= */}
        {/* ADMIN ROUTES */}
        {/* ================================= */}

        {/* SEPARATE ADMIN LOGIN */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* ADMIN DASHBOARD AND OTHER ADMIN PAGES */}
        <Route
          path="/admin/*"
          element={<Admin />}
        />

        {/* 404 PAGE */}
        <Route
          path="*"
          element={
            <main className="empty-state">
              <h1>Page not found</h1>

              <a href="/" className="btn btn-dark">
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