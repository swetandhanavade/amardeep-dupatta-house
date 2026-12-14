import React, { useEffect } from "react";
import {
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import QuickViewModal from "./components/QuickViewModal";
import ToastContainer from "./components/ToastContainer";
import ChatbotWidget from "./components/ChatbotWidget";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import OrderTracking from "./pages/OrderTracking";
import Account from "./pages/Account";
import Wishlist from "./pages/Wishlist";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";

import About from "./pages/About";
import Contact from "./pages/Contact";
import PolicyPage from "./pages/PolicyPage";
import { SiteConfigProvider } from "./context/SiteConfigContext";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [pathname]);

  return null;
}

export default function App() {
  const location = useLocation();

  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <SiteConfigProvider>
      <ScrollToTop />

      {!isAdmin && <Header />}

      <div key={location.pathname} className="page-fade-in">
      <Routes>
        {/* HOME */}
        <Route path="/" element={<Home />} />

        {/* ALL COLLECTIONS */}
        <Route path="/collections" element={<Products />} />

        {/* COLLECTION CATEGORY */}
        <Route
          path="/collections/:category"
          element={<Products />}
        />

        {/* CATEGORY URL ALIAS */}
        <Route
          path="/category/:category"
          element={<Products />}
        />

        {/* ALL PRODUCTS */}
        <Route path="/products" element={<Products />} />
        <Route path="/products/*" element={<Products />} />

        {/* NEW ARRIVALS */}
        <Route path="/new-arrivals" element={<Products />} />

        {/* BEST SELLERS */}
        <Route path="/best-sellers" element={<Products />} />

        {/* FABRIC URLS */}
        <Route path="/fabrics" element={<Products />} />
        <Route path="/fabrics/:fabric" element={<Products />} />

        {/* SINGULAR FABRIC URL SUPPORT */}
        <Route path="/fabric/:fabric" element={<Products />} />

        {/* OCCASION URLS */}
        <Route path="/occasions" element={<Products />} />
        <Route
          path="/occasions/:occasion"
          element={<Products />}
        />

        {/* COLOR URLS */}
        <Route path="/colors" element={<Products />} />
        <Route path="/colors/:color" element={<Products />} />

        {/* CRAFT URLS */}
        <Route path="/craft/:craft" element={<Products />} />
        <Route path="/crafts/:craft" element={<Products />} />

        {/* PRICE FILTER URLS */}
        <Route path="/price/:price" element={<Products />} />
        <Route path="/prices/:price" element={<Products />} />

        {/* PRODUCT DETAILS */}
        <Route
          path="/product/:slug"
          element={<ProductDetails />}
        />

        {/* CART */}
        <Route path="/cart" element={<Cart />} />

        {/* CHECKOUT */}
        <Route path="/checkout" element={<Checkout />} />

        {/* ORDER SUCCESS */}
        <Route
          path="/order-success"
          element={<OrderSuccess />}
        />

        {/* ORDER DETAILS & FLIPKART-STYLE TRACKING */}
        <Route
          path="/orders/:id"
          element={<OrderTracking />}
        />
        <Route
          path="/account/orders/:id"
          element={<OrderTracking />}
        />

        {/* CUSTOMER ACCOUNT */}
        <Route path="/account" element={<Account />} />

        <Route
          path="/login"
          element={<Navigate to="/account" replace />}
        />

        <Route
          path="/register"
          element={<Navigate to="/account" replace />}
        />

        {/* WISHLIST */}
        <Route path="/wishlist" element={<Wishlist />} />

        {/* ABOUT */}
        <Route path="/about" element={<About />} />

        <Route
          path="/about-us"
          element={<Navigate to="/about" replace />}
        />

        {/* CONTACT */}
        <Route path="/contact" element={<Contact />} />

        <Route
          path="/contact-us"
          element={<Navigate to="/contact" replace />}
        />

        {/* POLICY & CMS PAGES */}
        <Route
          path="/privacy-policy"
          element={<PolicyPage slug="privacy-policy" />}
        />
        <Route
          path="/terms-and-conditions"
          element={<PolicyPage slug="terms-and-conditions" />}
        />
        <Route
          path="/shipping-policy"
          element={<PolicyPage slug="shipping-policy" />}
        />
        <Route
          path="/return-policy"
          element={<PolicyPage slug="return-policy" />}
        />
        <Route path="/pages/:slug" element={<PolicyPage />} />

        {/* ADMIN */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/*" element={<Admin />} />

        {/* 404 */}
        <Route
          path="*"
          element={
            <main className="empty-state container">
              <span className="eyebrow">
                404 · PAGE NOT FOUND
              </span>

              <h1>Page not found</h1>

              <p>
                The drape or collection you are looking for may
                have moved.
              </p>

              <a href="/" className="btn btn-dark">
                Return Home
              </a>
            </main>
          }
        />
      </Routes>
      </div>

      {/* GLOBAL STORE OVERLAYS */}
      {!isAdmin && <CartDrawer />}
      {!isAdmin && <QuickViewModal />}
      {!isAdmin && <ToastContainer />}
      {!isAdmin && <ChatbotWidget />}

      {!isAdmin && <Footer />}
    </SiteConfigProvider>
  );
}