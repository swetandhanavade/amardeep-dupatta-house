
import "./Account.css";

import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  Package,
  History,
  Heart,
  LogOut,
  ShoppingBag,
  ArrowRight,
  KeyRound,
  Eye,
  EyeOff
} from "lucide-react";

import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
import { getStatusClassName, getStatusDisplayLabel } from "../utils/orderTrackingHelpers";

export default function Account() {
  const {
    user,
    login,
    logout,
    wishlist
  } = useStore();

  const nav = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState("login");
  const [tab, setTab] = useState(searchParams.get("tab") || "dashboard");

  useEffect(() => {
    const qTab = searchParams.get("tab");
    if (qTab && ["dashboard", "profile", "orders", "history", "wishlist", "password"].includes(qTab)) {
      setTab(qTab);
    }
  }, [searchParams]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: ""
  });

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // LOAD CUSTOMER DATA ONLY
  useEffect(() => {
    // Admin should never load customer dashboard data
    if (!user || user.role === "admin") return;

    setProfile({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || ""
    });

    api.get("/orders/my")
      .then((r) => {
        setOrders(r.data.orders || []);
      })
      .catch(() => {
        setError("Could not load your orders.");
      });

  }, [user]);

  // CUSTOMER LOGIN / REGISTER
  const submit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setBusy(true);

    try {
      const r = await api.post(`/auth/${mode}`, {
        ...form,
        email: form.email.trim().toLowerCase()
      });

      // ADMIN LOGIN NOT ALLOWED FROM CUSTOMER ACCOUNT PAGE
      if (r.data.user?.role === "admin") {
        setError(
          "This is an administrator account. Please use the separate Admin Login page."
        );
        return;
      }

      // CUSTOMER LOGIN
      login(r.data);

      const redirectTarget = location.state?.from || "/account";
      nav(redirectTarget, { replace: true });

    } catch (e) {
      setError(
        e.response?.data?.message || "Unable to continue."
      );
    } finally {
      setBusy(false);
    }
  };

  // SAVE PROFILE
  const saveProfile = async (e) => {
    e.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const r = await api.patch("/auth/profile", profile);

      login({
        token: localStorage.getItem("amardeep_token"),
        user: r.data.user
      });

      setMessage("Your profile has been saved.");

    } catch (e) {
      setError(
        e.response?.data?.message || "Could not save profile."
      );
    } finally {
      setBusy(false);
    }
  };

  // CHANGE PASSWORD
  const changePassword = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setBusy(true);

    try {
      const r = await api.patch("/auth/change-password", {
        currentPassword,
        newPassword
      });

      setMessage(
        r.data.message || "Password changed successfully."
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setShowPasswords({
        current: false,
        new: false,
        confirm: false
      });

    } catch (e) {
      setError(
        e.response?.data?.message || "Unable to change password."
      );
    } finally {
      setBusy(false);
    }
  };

  // ADMIN OR LOGGED-OUT USER: SHOW CUSTOMER LOGIN PAGE
  if (!user || user.role === "admin") {
    return (
      <main className="account-card">

        <span className="eyebrow">
          THE AMARDEEP EXPERIENCE
        </span>

        <h1>
          {mode === "login"
            ? "Welcome back."
            : "Create your account."}
        </h1>

        <p>
          Sign in to enjoy a more personal shopping experience.
        </p>

        <form onSubmit={submit} className="checkout-form">

          {mode === "register" && (
            <label>
              Full name

              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value
                  })
                }
              />
            </label>
          )}

          <label>
            Email

            <input
              required
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value
                })
              }
            />
          </label>

          <label>
            Password

            <input
              required
              minLength={8}
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value
                })
              }
            />
          </label>

          {mode === "register" && (
            <label>
              Phone

              <input
                value={form.phone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    phone: e.target.value
                  })
                }
              />
            </label>
          )}

          {error && (
            <p className="error-text">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn btn-dark full-btn"
          >
            {busy
              ? "PLEASE WAIT..."
              : mode === "login"
              ? "SIGN IN"
              : "CREATE ACCOUNT"}
          </button>

        </form>

        <button
          type="button"
          className="switch-mode"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
            setMessage("");
          }}
        >
          {mode === "login"
            ? "New here? Create an account"
            : "Already registered? Sign in"}
        </button>

      </main>
    );
  }

  // CUSTOMER SIDEBAR ITEMS
  const navItems = [
    ["dashboard", LayoutDashboard, "Dashboard"],
    ["profile", UserRound, "My Profile"],
    ["orders", Package, "My Orders"],
    ["history", History, "Order History"],
    ["wishlist", Heart, "Wishlist"],
    ["password", KeyRound, "Change Password"]
  ];

  const money = (n) =>
    `₹${Number(n || 0).toLocaleString("en-IN")}`;

  return (
    <main className="account-dashboard">

      {/* SIDEBAR */}
      <aside className="account-sidebar">

        <div className="account-welcome">

          <span className="account-avatar">
            {user.name?.charAt(0)?.toUpperCase()}
          </span>

          <div>
            <b>{user.name}</b>
            <small>{user.email}</small>
          </div>

        </div>

        <span className="account-nav-caption">
          MY ACCOUNT
        </span>

        {navItems.map(([key, Icon, label]) => (
          <button
            type="button"
            key={key}
            className={tab === key ? "active" : ""}
            onClick={() => {
              setTab(key);
              setError("");
              setMessage("");
            }}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}

        <button
          type="button"
          className="account-logout"
          onClick={() => {
            logout();
            nav("/");
          }}
        >
          <LogOut size={18} />
          Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <section className="account-content">

        <div className="account-content-head">

          <div>
            <span className="eyebrow">
              YOUR AMARDEEP ACCOUNT
            </span>

            <h1>
              {navItems.find((x) => x[0] === tab)?.[2]}
            </h1>
          </div>

          <button
            type="button"
            className="account-shop-link"
            onClick={() => nav("/products")}
          >
            Continue shopping
            <ArrowRight size={16} />
          </button>

        </div>

        {/* ALERTS */}
        {message && (
          <div className="account-alert success">
            {message}
          </div>
        )}

        {error && (
          <div className="account-alert">
            {error}
          </div>
        )}

        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <>
            <div className="account-hero">

              <span className="eyebrow">
                WELCOME BACK
              </span>

              <h2>
                Hello, {user.name?.split(" ")[0]}.
              </h2>

              <p>
                Your personal space for beautiful finds,
                orders and account details.
              </p>

              <button
                type="button"
                className="btn btn-dark"
                onClick={() => nav("/products")}
              >
                EXPLORE COLLECTION
              </button>

            </div>

            <div className="account-summary-grid">

              <button
                type="button"
                onClick={() => setTab("orders")}
              >
                <Package />

                <b>
                  {orders.filter(
                    (o) =>
                      !["Delivered", "Cancelled"].includes(o.status)
                  ).length}
                </b>

                <span>Active orders</span>
              </button>

              <button
                type="button"
                onClick={() => setTab("history")}
              >
                <History />

                <b>{orders.length}</b>

                <span>Order history</span>
              </button>

              <button
                type="button"
                onClick={() => setTab("wishlist")}
              >
                <Heart />

                <b>{wishlist.length}</b>

                <span>Wishlist items</span>
              </button>

            </div>

            <section className="account-section">
              <h2>Recent orders</h2>

              <OrderCards orders={orders.slice(0, 3)} />
            </section>
          </>
        )}

        {/* PROFILE */}
        {tab === "profile" && (
          <form
            className="account-section profile-form"
            onSubmit={saveProfile}
          >

            <h2>Personal information</h2>

            <p>
              Keep your contact details up to date.
            </p>

            <label>
              Full name

              <input
                required
                value={profile.name}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    name: e.target.value
                  })
                }
              />
            </label>

            <label>
              Email address

              <input
                required
                type="email"
                value={profile.email}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    email: e.target.value
                  })
                }
              />
            </label>

            <label>
              Phone number

              <input
                value={profile.phone}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    phone: e.target.value
                  })
                }
              />
            </label>

            <button
              type="submit"
              disabled={busy}
              className="btn btn-dark"
            >
              {busy ? "SAVING..." : "SAVE CHANGES"}
            </button>

          </form>
        )}

        {/* ORDERS */}
        {tab === "orders" && (
          <section className="account-section">
            <h2>Current and active orders</h2>

            <OrderCards
              orders={orders.filter(
                (o) =>
                  !["Delivered", "Cancelled"].includes(o.status)
              )}
            />
          </section>
        )}

        {/* ORDER HISTORY */}
        {tab === "history" && (
          <section className="account-section">
            <h2>All previous orders</h2>

            <OrderCards orders={orders} />
          </section>
        )}

        {/* WISHLIST */}
        {tab === "wishlist" && (
          <section className="account-section">

            <h2>Your saved pieces</h2>

            {wishlist.length ? (
              <div className="product-grid">
                {wishlist.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            ) : (

              <div className="account-empty">
                <Heart />

                <p>
                  Your wishlist is waiting for something special.
                </p>

                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => nav("/products")}
                >
                  DISCOVER DUPATTAS
                </button>
              </div>

            )}

          </section>
        )}

        {/* CHANGE PASSWORD */}
        {tab === "password" && (
          <form
            className="account-section profile-form change-password-form"
            onSubmit={changePassword}
          >

            <h2>Change Password</h2>

            <p>
              Update your password to keep your
              Amardeep account secure.
            </p>

            <label>
              Current Password

              <div className="password-input-wrap">
                <input
                  required
                  autoComplete="current-password"
                  type={showPasswords.current ? "text" : "password"}
                  placeholder="Enter current password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value
                    })
                  }
                />

                <button
                  type="button"
                  className="password-eye"
                  aria-label="Show or hide current password"
                  onClick={() =>
                    setShowPasswords({
                      ...showPasswords,
                      current: !showPasswords.current
                    })
                  }
                >
                  {showPasswords.current ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>

            <label>
              New Password

              <div className="password-input-wrap">
                <input
                  required
                  minLength={8}
                  autoComplete="new-password"
                  type={showPasswords.new ? "text" : "password"}
                  placeholder="Enter new password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value
                    })
                  }
                />

                <button
                  type="button"
                  className="password-eye"
                  aria-label="Show or hide new password"
                  onClick={() =>
                    setShowPasswords({
                      ...showPasswords,
                      new: !showPasswords.new
                    })
                  }
                >
                  {showPasswords.new ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>

            <label>
              Confirm New Password

              <div className="password-input-wrap">
                <input
                  required
                  minLength={8}
                  autoComplete="new-password"
                  type={showPasswords.confirm ? "text" : "password"}
                  placeholder="Confirm new password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value
                    })
                  }
                />

                <button
                  type="button"
                  className="password-eye"
                  aria-label="Show or hide confirm password"
                  onClick={() =>
                    setShowPasswords({
                      ...showPasswords,
                      confirm: !showPasswords.confirm
                    })
                  }
                >
                  {showPasswords.confirm ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>

            <div className="password-hint">
              Password must contain at least 8 characters.
            </div>

            <button
              type="submit"
              disabled={busy}
              className="btn btn-dark"
            >
              {busy ? "UPDATING..." : "UPDATE PASSWORD"}
            </button>

          </form>
        )}

      </section>

    </main>
  );
}


// ORDER CARDS
function OrderCards({ orders }) {

  const money = (n) =>
    `₹${Number(n || 0).toLocaleString("en-IN")}`;

  return orders.length ? (

    <div className="account-orders">

      {orders.map((o) => (

        <Link
          to={`/orders/${o._id}`}
          className="account-order account-order-link"
          key={o._id}
        >

          <div className="account-order-top">

            <div>
              <b>
                Order #{o._id.slice(-7).toUpperCase()}
              </b>

              <small>
                {new Date(o.createdAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                  }
                )}
              </small>
            </div>

            <span className={`status-pill ${getStatusClassName(o.status)}`}>
              {getStatusDisplayLabel(o.status)}
            </span>

          </div>

          <div className="account-order-items">

            {o.items?.map((it, i) => (

              <div key={i}>

                <img
                  src={imageUrl(it.image)}
                  alt={it.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/red-embroidered-dupatta.jfif";
                  }}
                />

                <span>
                  {it.name}

                  <small>
                    Qty: {it.quantity} · {money(it.price)}
                    {it.color ? ` · ${it.color}` : ""}
                    {it.size ? ` · ${it.size}` : ""}
                  </small>
                </span>

              </div>

            ))}

          </div>

          <div className="account-order-bottom">

            <div>
              <span>
                {o.items?.length || 0} item type(s)
              </span>
              {o.trackingNumber && (
                <small className="account-order-track-meta">
                  {" "}· AWB: {o.trackingNumber}
                </small>
              )}
            </div>

            <div className="account-order-bottom-right">
              <b>{money(o.total)}</b>
              <span className="account-order-track-cta">
                Track Order &amp; Details →
              </span>
            </div>

          </div>

        </Link>

      ))}

    </div>

  ) : (

    <div className="account-empty">

      <ShoppingBag />

      <p>No orders to show yet.</p>

    </div>

  );
}
