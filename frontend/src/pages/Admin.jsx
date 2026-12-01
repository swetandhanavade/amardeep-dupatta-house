
import "./Admin.css";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  RefreshCw,
  Upload,
  BarChart3,
  Mail,
  Search,
  Eye,
  EyeOff,
  Tag
} from "lucide-react";

import api, { imageUrl } from "../api";
import { useStore } from "../context/StoreContext";
import Discounts from "./Discounts";
import "./admin-profile.css";

const blank = {
  name: "",
  category: "Bridal Dupatta",
  collection: "New Arrivals",
  description: "",
  price: "",
  compareAtPrice: "",
  image: "",
  images: [],
  fabric: "",
  stock: "0",
  variations: [],
  featured: false,
  isActive: true
};

const blankVariation = {
  color: "",
  fabric: "",
  size: "",
  price: "",
  compareAtPrice: "",
  stock: "0",
  image: "",
  sku: "",
  isActive: true
};

const pathToTab = {
  "/admin": "dashboard",
  "/admin/products": "products",
  "/admin/orders": "orders",
  "/admin/customers": "customers",
  "/admin/profile": "profile",
  "/admin/analytics": "analytics",
  "/admin/inquiries": "inquiries",
  "/admin/discounts": "discounts"
};

const tabToPath = {
  dashboard: "/admin",
  products: "/admin/products",
  orders: "/admin/orders",
  customers: "/admin/customers",
  profile: "/admin/profile",
  analytics: "/admin/analytics",
  inquiries: "/admin/inquiries",
  discounts: "/admin/discounts"
};

export default function Admin() {
  const { user, login, logout } = useStore();

  const nav = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState(
    pathToTab[location.pathname] || "dashboard"
  );

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);

  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || ""
  });

  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // LOAD ADMIN DATA
  const load = async () => {
    try {
      const [p, o, c] = await Promise.all([
        api.get("/products/admin/all"),
        api.get("/orders"),
        api.get("/auth/customers")
      ]);

      setProducts(p.data.products || []);
      setOrders(o.data.orders || []);
      setCustomers(c.data.customers || []);
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Could not load admin data."
      );
    }

    try {
      const r = await api.get("/inquiries");
      setInquiries(r.data.inquiries || r.data || []);
    } catch (e) {
      console.log("Inquiry loading error:", e);
    }
  };

  // CHECK ADMIN LOGIN
  useEffect(() => {
    if (!user || user.role !== "admin") {
      nav("/admin/login", { replace: true });
      return;
    }

    setProfile({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || ""
    });

    load();
  }, []);

  // UPDATE TAB WHEN URL CHANGES
  useEffect(() => {
    const currentTab = pathToTab[location.pathname];

    if (currentTab) {
      setTab(currentTab);
    }
  }, [location.pathname]);

  // NAVIGATE ADMIN PAGES
  const openTab = (key) => {
    setTab(key);
    setMessage("");

    if (tabToPath[key]) {
      nav(tabToPath[key]);
    }
  };

  // EDIT PRODUCT
  const startEdit = (p) => {
    setEditing(p._id);

    setForm({
      ...blank,
      ...p,
      variations: (p.variations || []).map((v) => ({
        ...blankVariation,
        ...v
      }))
    });

    setTab("form");
    setMessage("");
  };

  // RESET PRODUCT FORM
  const reset = () => {
    setEditing(null);
    setForm({
      ...blank,
      variations: []
    });
  };

  // ADD VARIATION
  const addVariation = () => {
    setForm((old) => ({
      ...old,
      variations: [
        ...(old.variations || []),
        { ...blankVariation }
      ]
    }));
  };

  // UPDATE VARIATION
  const updateVariation = (index, field, value) => {
    setForm((old) => ({
      ...old,
      variations: old.variations.map((variation, i) =>
        i === index
          ? { ...variation, [field]: value }
          : variation
      )
    }));
  };

  // DELETE VARIATION
  const deleteVariation = (index) => {
    if (!window.confirm("Delete this product variation?")) return;

    setForm((old) => ({
      ...old,
      variations: old.variations.filter((_, i) => i !== index)
    }));
  };

  // UPLOAD MAIN PRODUCT IMAGE
  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const data = new FormData();
    data.append("image", file);

    try {
      const r = await api.post("/upload", data, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      setForm((old) => ({
        ...old,
        image: r.data.url
      }));

      setMessage("Product image uploaded successfully.");
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Image upload failed."
      );
    } finally {
      e.target.value = "";
    }
  };

  // UPLOAD VARIATION IMAGE
  const uploadVariationImage = async (e, index) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const data = new FormData();
    data.append("image", file);

    try {
      const r = await api.post("/upload", data, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      updateVariation(index, "image", r.data.url);
      setMessage(`Variation ${index + 1} image uploaded successfully.`);
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Variation image upload failed."
      );
    } finally {
      e.target.value = "";
    }
  };

  // SAVE PRODUCT
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      if (!form.name.trim()) {
        setMessage("Please enter product name.");
        setBusy(false);
        return;
      }

      if (!form.image.trim()) {
        setMessage("Please add a main product image.");
        setBusy(false);
        return;
      }

      if (
        form.variations.some(
          (v) =>
            !v.color?.trim() ||
            !v.fabric?.trim() ||
            !v.size?.trim() ||
            v.price === "" ||
            Number(v.price) < 0
        )
      ) {
        setMessage(
          "Please complete colour, fabric, size and selling price for every variation."
        );
        setBusy(false);
        return;
      }

      const payload = {
        ...form,
        price: Number(form.price),
        compareAtPrice: Number(form.compareAtPrice || 0),
        stock: Number(form.stock || 0),
        variations: form.variations.map((v) => ({
          ...v,
          price: Number(v.price),
          compareAtPrice: Number(v.compareAtPrice || 0),
          stock: Number(v.stock || 0),
          isActive: v.isActive !== false
        }))
      };

      if (editing) {
        await api.put(`/products/${editing}`, payload);
      } else {
        await api.post("/products", payload);
      }

      setMessage(
        editing
          ? "Product updated successfully."
          : "Product added successfully."
      );

      reset();
      setTab("products");
      nav("/admin/products");
      await load();
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Could not save product."
      );
    } finally {
      setBusy(false);
    }
  };

  // DELETE PRODUCT
  const remove = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;

    try {
      await api.delete(`/products/${id}`);
      setMessage("Product deleted successfully.");
      await load();
    } catch (e) {
      setMessage(
        e.response?.data?.message || "Delete failed."
      );
    }
  };

  // DELETE ORDER
  const deleteOrder = async (id) => {
    if (!window.confirm(
      "Are you sure you want to permanently delete this order?"
    )) return;

    try {
      await api.delete(`/orders/${id}`);

      setOrders((old) =>
        old.filter((order) => order._id !== id)
      );

      setCustomerOrders((old) =>
        old.filter((order) => order._id !== id)
      );

      setMessage("Order deleted successfully.");
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Could not delete order."
      );
    }
  };

  // DELETE CUSTOMER
  const deleteCustomer = async (id) => {
    if (!window.confirm(
      "Are you sure you want to permanently delete this customer account?"
    )) return;

    try {
      await api.delete(`/auth/customers/${id}`);

      setCustomers((old) =>
        old.filter((customer) => customer._id !== id)
      );

      if (selectedCustomer?._id === id) {
        setSelectedCustomer(null);
        setCustomerOrders([]);
        setTab("customers");
        nav("/admin/customers");
      }

      setMessage("Customer deleted successfully.");
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Could not delete customer."
      );
    }
  };

  // UPDATE ORDER STATUS
  const status = async (id, value) => {
    try {
      await api.patch(`/orders/${id}/status`, {
        status: value
      });

      setMessage("Order status updated.");
      await load();

      if (selectedCustomer) {
        const r = await api.get(
          `/auth/customers/${selectedCustomer._id}`
        );
        setCustomerOrders(r.data.orders || []);
      }
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Status update failed."
      );
    }
  };

  // OPEN CUSTOMER DETAILS
  const openCustomer = async (c) => {
    try {
      const r = await api.get(`/auth/customers/${c._id}`);

      setSelectedCustomer(r.data.customer);
      setCustomerOrders(r.data.orders || []);
      setTab("customer-detail");
      setMessage("");
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Could not open customer details."
      );
    }
  };

  // SAVE ADMIN PROFILE
  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const r = await api.patch("/auth/profile", profile);

      login({
        token: localStorage.getItem("amardeep_token"),
        user: r.data.user
      });

      setProfile({
        name: r.data.user.name,
        email: r.data.user.email,
        phone: r.data.user.phone || ""
      });

      setMessage("Admin profile saved successfully.");
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Could not save profile."
      );
    } finally {
      setBusy(false);
    }
  };

  // CHANGE ADMIN PASSWORD
  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    if (passwordForm.newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (
      passwordForm.newPassword !==
      passwordForm.confirmPassword
    ) {
      setPasswordError(
        "New password and confirmation do not match."
      );
      return;
    }

    if (
      passwordForm.currentPassword ===
      passwordForm.newPassword
    ) {
      setPasswordError(
        "Your new password must be different from the current password."
      );
      return;
    }

    setPasswordBusy(true);

    try {
      const response = await api.patch(
        "/auth/change-password",
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        }
      );

      setPasswordMessage(
        response.data.message ||
        "Password updated successfully."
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
      setPasswordError(
        e.response?.data?.message ||
        "Unable to change password."
      );
    } finally {
      setPasswordBusy(false);
    }
  };

  // UPDATE INQUIRY STATUS
  const updateInquiryStatus = async (id, value) => {
    try {
      await api.patch(`/inquiries/${id}`, {
        status: value
      });

      setInquiries((old) =>
        old.map((inquiry) =>
          inquiry._id === id
            ? { ...inquiry, status: value }
            : inquiry
        )
      );

      setMessage("Inquiry status updated.");
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Could not update inquiry status."
      );
    }
  };

  // DELETE INQUIRY
  const deleteInquiry = async (id) => {
    if (!window.confirm("Delete this inquiry permanently?")) return;

    try {
      await api.delete(`/inquiries/${id}`);

      setInquiries((old) =>
        old.filter((inquiry) => inquiry._id !== id)
      );

      setMessage("Inquiry deleted successfully.");
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Could not delete inquiry."
      );
    }
  };

  if (!user || user.role !== "admin") {
    return null;
  }

  const titles = {
    dashboard: "Dashboard",
    analytics: "Analytics",
    products: "Product management",
    orders: "Order management",
    customers: "Registered customers",
    inquiries: "Customer inquiries",
    discounts: "Discounts & Coupons",
    profile: "Admin profile",
    form: editing ? "Edit product" : "Add product",
    "customer-detail": "Customer details"
  };

  return (
    <div className="admin-shell">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <Link to="/" className="brand admin-brand">
          <img
            src="/amardeep-logo.png"
            alt="Amardeep Dupatta House"
            className="admin-brand-logo"
          />
          <small>ADMIN STUDIO</small>
        </Link>

        <p className="admin-label">WORKSPACE</p>

        {[
          ["dashboard", LayoutDashboard, "Dashboard"],
          ["analytics", BarChart3, "Analytics"],
          ["products", Package, "Products"],
          ["orders", ShoppingCart, "Orders"],
          ["customers", Users, "Customers"],
          ["inquiries", Mail, "Inquiries"],
          ["discounts", Tag, "Discounts"],
          ["profile", Pencil, "My profile"]
        ].map(([key, Icon, label]) => (
          <button
            key={key}
            className={
              tab === key ||
              (key === "customers" && tab === "customer-detail")
                ? "selected"
                : ""
            }
            onClick={() => openTab(key)}
          >
            <Icon size={18} />
            {label}

            {key === "inquiries" && inquiries.length > 0 && (
              <span className="inquiry-count">
                {inquiries.length}
              </span>
            )}
          </button>
        ))}

        <div className="admin-side-bottom">
          <button onClick={load}>
            <RefreshCw size={17} />
            Refresh data
          </button>

          <button
            onClick={() => {
              logout();
              nav("/");
            }}
          >
            <LogOut size={17} />
            Sign out
          </button>

          <Link to="/">← View website</Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        <header className="admin-top">
          <div>
            <span className="eyebrow">
              AMARDEEP DUPATTA HOUSE
            </span>
            <h1>{titles[tab]}</h1>
          </div>

          <span className="admin-user">
            {user.name} · Admin
          </span>
        </header>

        {message && (
          <div className="admin-message" role="status">
            {message}
          </div>
        )}

        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <>
            <div className="stats-grid">
              <div>
                <Package />
                <span>Total products</span>
                <b>{products.length}</b>
              </div>

              <div>
                <ShoppingCart />
                <span>Total orders</span>
                <b>{orders.length}</b>
              </div>

              <div>
                <Users />
                <span>Registered customers</span>
                <b>{customers.length}</b>
              </div>
            </div>

            <section className="admin-panel">
              <div className="panel-head">
                <h2>Recent orders</h2>
                <button onClick={() => openTab("orders")}>
                  View all →
                </button>
              </div>

              <OrderTable
                orders={orders.slice(0, 6)}
                onStatus={status}
              />
            </section>

            <section className="admin-panel">
              <div className="panel-head">
                <h2>Recently registered customers</h2>
                <button onClick={() => openTab("customers")}>
                  View customers →
                </button>
              </div>

              <CustomerTable
                customers={customers.slice(0, 5)}
                onOpen={openCustomer}
              />
            </section>
          </>
        )}

        {/* ANALYTICS */}
        {tab === "analytics" && (
          <Analytics
            products={products}
            orders={orders}
            customers={customers}
          />
        )}

        {/* DISCOUNTS */}
        {tab === "discounts" && <Discounts />}

        {/* CUSTOMERS */}
        {tab === "customers" && (
          <section className="admin-panel">
            <div className="panel-head">
              <h2>
                All registered customers ({customers.length})
              </h2>
            </div>

            <CustomerTable
              customers={customers}
              onOpen={openCustomer}
              onDelete={deleteCustomer}
            />
          </section>
        )}

        {/* CUSTOMER DETAILS */}
        {tab === "customer-detail" && selectedCustomer && (
          <>
            <section className="admin-panel">
              <div className="panel-head">
                <h2>{selectedCustomer.name}</h2>
                <button onClick={() => openTab("customers")}>
                  ← Back to customers
                </button>
              </div>

              <div className="customer-detail-grid">
                <div>
                  <small>EMAIL ADDRESS</small>
                  <b>{selectedCustomer.email}</b>
                </div>

                <div>
                  <small>PHONE NUMBER</small>
                  <b>{selectedCustomer.phone || "Not provided"}</b>
                </div>

                <div>
                  <small>REGISTERED ON</small>
                  <b>
                    {new Date(
                      selectedCustomer.createdAt
                    ).toLocaleDateString("en-IN")}
                  </b>
                </div>

                <div>
                  <small>CUSTOMER ID</small>
                  <b>{selectedCustomer._id}</b>
                </div>
              </div>

              <button
                className="table-action danger"
                onClick={() => deleteCustomer(selectedCustomer._id)}
              >
                <Trash2 size={16} />
                Delete customer
              </button>
            </section>

            <section className="admin-panel">
              <div className="panel-head">
                <h2>
                  Customer orders ({customerOrders.length})
                </h2>
              </div>

              <OrderTable
                orders={customerOrders}
                onStatus={status}
                onDelete={deleteOrder}
              />
            </section>
          </>
        )}

        {/* INQUIRIES */}
        {tab === "inquiries" && (
          <InquiryPage
            inquiries={inquiries}
            onStatus={updateInquiryStatus}
            onDelete={deleteInquiry}
            onRefresh={load}
          />
        )}

        {/* ADMIN PROFILE */}
        {tab === "profile" && (
          <section className="admin-panel admin-profile-combined">
            <form
              className="admin-profile-form"
              onSubmit={saveProfile}
            >
              <div className="panel-head">
                <h2>Administrator details</h2>
              </div>

              <div className="admin-form-grid">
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
              </div>

              <button
                type="submit"
                disabled={busy}
                className="admin-primary save-product"
              >
                {busy ? "SAVING..." : "SAVE PROFILE"}
              </button>
            </form>

            <div className="admin-profile-divider" />

            <form
              className="admin-password-form"
              onSubmit={changePassword}
            >
              <div className="panel-head">
                <h2>Change Password</h2>
              </div>

              <p className="admin-password-help">
                Update your administrator password to keep your account secure.
              </p>

              {passwordMessage && (
                <div className="admin-password-success" role="status">
                  {passwordMessage}
                </div>
              )}

              {passwordError && (
                <div className="admin-password-error" role="alert">
                  {passwordError}
                </div>
              )}

              <div className="admin-password-fields">
                {[
                  ["currentPassword", "Current Password", "current"],
                  ["newPassword", "New Password", "new"],
                  ["confirmPassword", "Confirm New Password", "confirm"]
                ].map(([field, label, key]) => (
                  <label key={field}>
                    {label}

                    <div className="admin-password-input">
                      <input
                        type={showPasswords[key] ? "text" : "password"}
                        autoComplete={
                          key === "current"
                            ? "current-password"
                            : "new-password"
                        }
                        required
                        minLength={key === "current" ? undefined : 8}
                        value={passwordForm[field]}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            [field]: e.target.value
                          })
                        }
                        placeholder={`Enter ${label.toLowerCase()}`}
                      />

                      <button
                        type="button"
                        className="admin-password-toggle"
                        onClick={() =>
                          setShowPasswords((old) => ({
                            ...old,
                            [key]: !old[key]
                          }))
                        }
                      >
                        {showPasswords[key]
                          ? <EyeOff size={18} />
                          : <Eye size={18} />}
                      </button>
                    </div>
                  </label>
                ))}
              </div>

              <small className="admin-password-help">
                New password must contain at least 8 characters.
              </small>

              <button
                type="submit"
                disabled={passwordBusy}
                className="admin-primary save-product"
              >
                {passwordBusy ? "UPDATING..." : "UPDATE PASSWORD"}
              </button>
            </form>
          </section>
        )}

        {/* PRODUCTS */}
        {tab === "products" && (
          <section className="admin-panel">
            <div className="panel-head">
              <h2>All products ({products.length})</h2>

              <button
                className="admin-primary"
                onClick={() => {
                  reset();
                  setTab("form");
                }}
              >
                <Plus size={16} />
                Add product
              </button>
            </div>

            <ProductTable
              products={products}
              onEdit={startEdit}
              onDelete={remove}
            />
          </section>
        )}

        {/* ADD / EDIT PRODUCT */}
        {tab === "form" && (
          <form className="admin-panel product-form" onSubmit={save}>
            <div className="panel-head">
              <h2>
                {editing ? "Update product details" : "New product details"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  reset();
                  setTab("products");
                  nav("/admin/products");
                }}
              >
                Cancel
              </button>
            </div>

            <div className="admin-form-grid">
              {[
                ["name", "Product name"],
                ["price", "Selling price (₹)"],
                ["compareAtPrice", "Original price (₹)"],
                ["stock", "Stock quantity"],
                ["fabric", "Fabric / material"]
              ].map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    required={["name", "price"].includes(key)}
                    type={
                      ["price", "compareAtPrice", "stock"].includes(key)
                        ? "number"
                        : "text"
                    }
                    min="0"
                    value={form[key] ?? ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        [key]: e.target.value
                      })
                    }
                  />
                </label>
              ))}

              <label>
                Category
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value
                    })
                  }
                >
                  {
                  [
                    "Bridal Dupatta",
                    "Bandhani",
                    "Designer Dupatta",
                    "Floral Dupatta",
                    "White Embroidery",
                    "Red Net Dupatta",
                    "Party Wear"
                  ].map((x) => (
                    <option key={x} value={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label>
                Collection
                <select
                  value={form.collection}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      collection: e.target.value
                    })
                  }
                >
                  {[
                    "New Arrivals",
                    "Best Sellers",
                    "Festive Edit",
                    "Bridal Edit"
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label className="wide">
                Description
                <textarea
                  rows="4"
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value
                    })
                  }
                />
              </label>

              <label className="wide">
                Product image URL
                <input
                  required
                  value={form.image}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      image: e.target.value
                    })
                  }
                  placeholder="Paste an image URL or upload below"
                />
              </label>

              <label className="upload-field">
                <Upload size={17} />
                Upload main product image
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={upload}
                />
              </label>
            </div>

            {form.image && (
              <img
                className="admin-preview"
                src={imageUrl(form.image)}
                alt="Product preview"
              />
            )}

            {/* PRODUCT VARIATIONS */}
            <section className="variation-admin-section">
              <div className="variation-admin-heading">
                <div>
                  <h3>Product Variations</h3>
                  <p>
                    Add different colours, fabrics, sizes, prices,
                    stock quantities and images for this product.
                  </p>
                </div>

                <button
                  type="button"
                  className="admin-primary"
                  onClick={addVariation}
                >
                  <Plus size={16} />
                  Add Variation
                </button>
              </div>

              {form.variations.length === 0 ? (
                <div className="variation-empty">
                  <Package size={30} />
                  <p>No variations added yet.</p>
                  <small>
                    Click "Add Variation" to add colour, fabric,
                    size and price options.
                  </small>
                </div>
              ) : (
                form.variations.map((variation, index) => (
                  <div className="variation-admin-card" key={variation._id || index}>
                    <div className="variation-card-heading">
                      <h4>Variation {index + 1}</h4>

                      <button
                        type="button"
                        className="table-action danger"
                        onClick={() => deleteVariation(index)}
                        title="Delete variation"
                      >
                        <Trash2 size={17} />
                        Delete
                      </button>
                    </div>

                    <div className="admin-form-grid variation-form-grid">
                      <label>
                        Colour *
                        <input
                          required
                          value={variation.color}
                          placeholder="Example: Royal Pink"
                          onChange={(e) =>
                            updateVariation(index, "color", e.target.value)
                          }
                        />
                      </label>

                      <label>
                        Fabric *
                        <input
                          required
                          value={variation.fabric}
                          placeholder="Example: Silk"
                          onChange={(e) =>
                            updateVariation(index, "fabric", e.target.value)
                          }
                        />
                      </label>

                      <label>
                        Size / Length *
                        <input
                          required
                          value={variation.size}
                          placeholder="Example: 2.5 Meter"
                          onChange={(e) =>
                            updateVariation(index, "size", e.target.value)
                          }
                        />
                      </label>

                      <label>
                        Selling Price (₹) *
                        <input
                          required
                          type="number"
                          min="0"
                          step="0.01"
                          value={variation.price}
                          placeholder="1499"
                          onChange={(e) =>
                            updateVariation(index, "price", e.target.value)
                          }
                        />
                      </label>

                      <label>
                        Original Price (₹)
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={variation.compareAtPrice}
                          placeholder="1999"
                          onChange={(e) =>
                            updateVariation(index, "compareAtPrice", e.target.value)
                          }
                        />
                      </label>

                      <label>
                        Stock Quantity
                        <input
                          type="number"
                          min="0"
                          value={variation.stock}
                          onChange={(e) =>
                            updateVariation(index, "stock", e.target.value)
                          }
                        />
                      </label>

                      <label>
                        SKU / Product Code
                        <input
                          value={variation.sku}
                          placeholder="Example: ADH-PINK-SILK"
                          onChange={(e) =>
                            updateVariation(index, "sku", e.target.value)
                          }
                        />
                      </label>

                      <label className="wide">
                        Variation Image URL
                        <input
                          value={variation.image}
                          placeholder="Paste variation image URL"
                          onChange={(e) =>
                            updateVariation(index, "image", e.target.value)
                          }
                        />
                      </label>

                      <label className="upload-field">
                        <Upload size={17} />
                        Upload variation image
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) =>
                            uploadVariationImage(e, index)
                          }
                        />
                      </label>

                      <label className="check-label variation-active-check">
                        <input
                          type="checkbox"
                          checked={variation.isActive !== false}
                          onChange={(e) =>
                            updateVariation(index, "isActive", e.target.checked)
                          }
                        />
                        Variation available on website
                      </label>
                    </div>

                    {variation.image && (
                      <div className="variation-preview-wrap">
                        <span>Variation image preview</span>
                        <img
                          className="variation-admin-preview"
                          src={imageUrl(variation.image)}
                          alt={`${variation.color} ${variation.fabric}`}
                        />
                      </div>
                    )}
                  </div>
                ))
              )}
            </section>

            <div className="admin-form-grid product-form-options">
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={!!form.featured}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      featured: e.target.checked
                    })
                  }
                />
                Featured product
              </label>

              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.isActive !== false}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isActive: e.target.checked
                    })
                  }
                />
                Visible on website
              </label>
            </div>

            <button
              disabled={busy}
              className="admin-primary save-product"
            >
              {busy
                ? "SAVING..."
                : editing
                ? "SAVE CHANGES"
                : "CREATE PRODUCT"}
            </button>
          </form>
        )}

        {/* ORDERS */}
        {tab === "orders" && (
          <section className="admin-panel">
            <div className="panel-head">
              <h2>Customer orders ({orders.length})</h2>
            </div>

            <OrderTable
              orders={orders}
              onStatus={status}
              onDelete={deleteOrder}
            />
          </section>
        )}
      </main>
    </div>
  );
}

// ==========================================
// INQUIRY PAGE
// ==========================================

function InquiryPage({
  inquiries,
  onStatus,
  onDelete,
  onRefresh
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredInquiries = inquiries.filter((inquiry) => {
    const searchableText = [
      inquiry.name,
      inquiry.customerName,
      inquiry.email,
      inquiry.phone,
      inquiry.subject,
      inquiry.topic,
      inquiry.message
    ].filter(Boolean).join(" ").toLowerCase();

    return (
      searchableText.includes(search.toLowerCase()) &&
      (
        statusFilter === "All" ||
        (inquiry.status || "New") === statusFilter
      )
    );
  });

  return (
    <section className="admin-panel inquiry-panel">
      <div className="inquiry-heading">
        <div>
          <h2>All inquiries</h2>
          <p>Manage customer messages and respond to enquiries.</p>
        </div>

        <div className="inquiry-total">
          {inquiries.length} Total
        </div>
      </div>

      <div className="inquiry-toolbar">
        <div className="inquiry-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search name, email, phone or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              className="inquiry-clear"
              onClick={() => setSearch("")}
            >
              Clear
            </button>
          )}
        </div>

        <select
          className="inquiry-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="New">New</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>

        <button
          className="inquiry-refresh"
          type="button"
          onClick={onRefresh}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="table-wrap inquiry-table-wrap">
        <table className="admin-table inquiry-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact details</th>
              <th>Subject</th>
              <th>Message</th>
              <th>Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredInquiries.map((inquiry) => (
              <tr key={inquiry._id}>
                <td>
                  <div className="inquiry-customer">
                    <div className="inquiry-avatar">
                      {(inquiry.name || inquiry.customerName || "C")
                        .charAt(0).toUpperCase()}
                    </div>
                    <b>
                      {inquiry.name || inquiry.customerName || "Unknown customer"}
                    </b>
                  </div>
                </td>

                <td>
                  <div className="inquiry-contact">
                    {inquiry.email ? (
                      <a href={`mailto:${inquiry.email}`}>
                        {inquiry.email}
                      </a>
                    ) : (
                      <span>No email</span>
                    )}

                    {inquiry.phone && (
                      <a href={`tel:${inquiry.phone}`}>
                        {inquiry.phone}
                      </a>
                    )}
                  </div>
                </td>

                <td>
                  <span className="inquiry-subject">
                    {inquiry.subject || inquiry.topic || "General inquiry"}
                  </span>
                </td>

                <td>
                  <div
                    className="inquiry-message"
                    title={inquiry.message || inquiry.description || ""}
                  >
                    {inquiry.message || inquiry.description || "No message provided"}
                  </div>
                </td>

                <td>
                  <span className="inquiry-date">
                    {inquiry.createdAt
                      ? new Date(inquiry.createdAt).toLocaleDateString("en-IN")
                      : "—"}
                  </span>
                </td>

                <td>
                  <select
                    className={`inquiry-status-select status-${(
                      inquiry.status || "New"
                    ).toLowerCase().replace(/\s+/g, "-")}`}
                    value={inquiry.status || "New"}
                    onChange={(e) => onStatus(inquiry._id, e.target.value)}
                  >
                    <option value="New">New</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </td>

                <td>
                  <button
                    className="inquiry-delete"
                    type="button"
                    onClick={() => onDelete(inquiry._id)}
                    title="Delete inquiry"
                  >
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredInquiries.length === 0 && (
          <div className="inquiry-empty">
            <div className="inquiry-empty-icon">
              <Mail size={32} />
            </div>
            <h3>
              {search || statusFilter !== "All"
                ? "No matching inquiries"
                : "No inquiries received yet"}
            </h3>
            <p>
              {search || statusFilter !== "All"
                ? "Try changing your search or status filter."
                : "Customer inquiries submitted through your website will appear here."}
            </p>

            {(search || statusFilter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {inquiries.length > 0 && (
        <div className="inquiry-footer">
          Showing {filteredInquiries.length} of {inquiries.length} inquiries
        </div>
      )}
    </section>
  );
}

// ==========================================
// ANALYTICS
// ==========================================

function Analytics({ products, orders, customers }) {
  const now = new Date();

  const deliveredOrders = orders.filter(
    (o) => o.status === "Delivered"
  );

  const totalRevenue = deliveredOrders.reduce(
    (sum, o) => sum + Number(o.total || 0),
    0
  );

  const nonCancelledOrders = orders.filter(
    (o) => o.status !== "Cancelled"
  );

  const salesRevenue = nonCancelledOrders.reduce(
    (sum, o) => sum + Number(o.total || 0),
    0
  );

  const orderStatuses = [
    "Pending",
    "Confirmed",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  const statusCounts = orderStatuses.map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length
  }));

  const monthlySales = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - i,
      1
    );

    const monthName = date.toLocaleDateString(
      "en-IN",
      { month: "short", year: "2-digit" }
    );

    const monthOrders = nonCancelledOrders.filter((o) => {
      const orderDate = new Date(o.createdAt);

      return (
        orderDate.getMonth() === date.getMonth() &&
        orderDate.getFullYear() === date.getFullYear()
      );
    });

    monthlySales.push({
      month: monthName,
      revenue: monthOrders.reduce(
        (sum, o) => sum + Number(o.total || 0),
        0
      ),
      count: monthOrders.length
    });
  }

  const maxMonthlyRevenue = Math.max(
    ...monthlySales.map((m) => m.revenue),
    1
  );

  const productSales = {};

  nonCancelledOrders.forEach((order) => {
    order.items?.forEach((item) => {
      const name = item.name || "Unknown product";

      if (!productSales[name]) {
        productSales[name] = {
          name,
          quantity: 0,
          revenue: 0
        };
      }

      productSales[name].quantity += Number(item.quantity || 0);
      productSales[name].revenue +=
        Number(item.price || 0) * Number(item.quantity || 0);
    });
  });

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const maxTopQuantity = Math.max(
    ...topProducts.map((p) => p.quantity),
    1
  );

  const maxStatusCount = Math.max(
    ...statusCounts.map((s) => s.count),
    1
  );

  return (
    <div className="analytics-page">
      <div className="stats-grid">
        <div>
          <ShoppingCart />
          <span>Total orders</span>
          <b>{orders.length}</b>
        </div>

        <div>
          <Package />
          <span>Total products</span>
          <b>{products.length}</b>
        </div>

        <div>
          <Users />
          <span>Total customers</span>
          <b>{customers.length}</b>
        </div>
      </div>

      <div className="stats-grid">
        <div>
          <span>Delivered revenue</span>
          <b>₹{totalRevenue.toLocaleString("en-IN")}</b>
        </div>

        <div>
          <span>Sales value (excluding cancelled)</span>
          <b>₹{salesRevenue.toLocaleString("en-IN")}</b>
        </div>

        <div>
          <span>Delivered orders</span>
          <b>{deliveredOrders.length}</b>
        </div>
      </div>

      <section className="admin-panel">
        <div className="panel-head">
          <h2>Monthly sales — Last 6 months</h2>
        </div>

        <div className="analytics-bars">
          {monthlySales.map((month) => (
            <div className="analytics-bar-item" key={month.month}>
              <small>
                ₹{month.revenue.toLocaleString("en-IN")}
              </small>
              <div
                className="analytics-bar"
                style={{
                  height: `${Math.max(
                    (month.revenue / maxMonthlyRevenue) * 180,
                    4
                  )}px`
                }}
              />
              <span>{month.month}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-panel">
        <div className="panel-head">
          <h2>Order status breakdown</h2>
        </div>

        <div className="analytics-status-list">
          {statusCounts.map(({ status, count }) => (
            <div key={status}>
              <div className="analytics-status-label">
                <span>{status}</span>
                <b>{count}</b>
              </div>
              <div className="analytics-track">
                <div
                  className="analytics-fill"
                  style={{
                    width: `${(count / maxStatusCount) * 100}%`
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-panel">
        <div className="panel-head">
          <h2>Top selling products</h2>
        </div>

        {topProducts.length === 0 ? (
          <p>No product sales data available yet.</p>
        ) : (
          <div className="analytics-status-list">
            {topProducts.map((product, index) => (
              <div key={product.name}>
                <div className="analytics-status-label">
                  <span>{index + 1}. {product.name}</span>
                  <b>{product.quantity} sold</b>
                </div>

                <div className="analytics-track">
                  <div
                    className="analytics-fill"
                    style={{
                      width: `${(product.quantity / maxTopQuantity) * 100}%`
                    }}
                  />
                </div>

                <small>
                  Sales: ₹{product.revenue.toLocaleString("en-IN")}
                </small>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="admin-panel">
        <div className="panel-head">
          <h2>Recent sales</h2>
        </div>

        <OrderTable
          orders={[...orders]
            .sort(
              (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            )
            .slice(0, 5)}
          onStatus={() => {}}
        />
      </section>
    </div>
  );
}

// ==========================================
// PRODUCT TABLE
// ==========================================

function ProductTable({ products, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Variations</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.map((p) => (
            <tr key={p._id}>
              <td>
                <div className="table-product">
                  <img src={imageUrl(p.image)} alt="" />
                  <span>{p.name}</span>
                </div>
              </td>

              <td>{p.category}</td>

              <td>
                ₹{Number(p.price).toLocaleString("en-IN")}
              </td>

              <td>{p.stock}</td>

              <td>{p.variations?.length || 0}</td>

              <td>
                <button
                  className="table-action"
                  onClick={() => onEdit(p)}
                  aria-label="Edit product"
                >
                  <Pencil size={16} />
                </button>

                <button
                  className="table-action danger"
                  onClick={() => onDelete(p._id)}
                  aria-label="Delete product"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}

          {!products.length && (
            <tr>
              <td colSpan="6">
                No products yet. Add your first product.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ==========================================
// CUSTOMER TABLE
// ==========================================

function CustomerTable({ customers, onOpen, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Joined</th>
            <th>Details</th>
            {onDelete && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {customers.map((c) => (
            <tr key={c._id}>
              <td><b>{c.name}</b></td>
              <td>{c.email}</td>
              <td>{c.phone || "—"}</td>

              <td>
                {new Date(c.createdAt).toLocaleDateString("en-IN")}
              </td>

              <td>
                <button
                  className="table-action"
                  onClick={() => onOpen(c)}
                >
                  View details →
                </button>
              </td>

              {onDelete && (
                <td>
                  <button
                    type="button"
                    className="table-action danger"
                    onClick={() => onDelete(c._id)}
                    title="Delete customer"
                  >
                    <Trash2 size={17} />
                  </button>
                </td>
              )}
            </tr>
          ))}

          {!customers.length && (
            <tr>
              <td colSpan={onDelete ? 6 : 5}>
                No registered customers yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ==========================================
// ORDER TABLE
// ==========================================

function OrderTable({ orders, onStatus, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="admin-table order-admin-table">
        <thead>
          <tr>
            <th>Order / Date</th>
            <th>Customer & delivery</th>
            <th>Products</th>
            <th>Total</th>
            <th>Status</th>
            <th>Update</th>
            {onDelete && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>
                #{o._id.slice(-6).toUpperCase()}
                <small>
                  {new Date(o.createdAt).toLocaleDateString("en-IN")}
                </small>
              </td>

              <td>
                <b>{o.customerName}</b>
                <small>{o.email} · {o.phone}</small>
                <small>
                  {o.address}, {o.city} - {o.pincode}
                </small>
              </td>

              <td>
                <div className="order-admin-items">
                  {o.items?.map((it, i) => (
                    <div key={i}>
                      <img
                        src={imageUrl(it.image)}
                        alt={it.name}
                      />

                      <span>
                        {it.name}
                        <small>
                          {it.color && `Colour: ${it.color} · `}
                          {it.fabric && `Fabric: ${it.fabric} · `}
                          {it.size && `Size: ${it.size} · `}
                          Qty {it.quantity} × ₹
                          {Number(it.price).toLocaleString("en-IN")}
                        </small>
                      </span>
                    </div>
                  ))}
                </div>
              </td>

              <td>
                <b>
                  ₹{Number(o.total).toLocaleString("en-IN")}
                </b>
                <small>
                  {o.paymentMethod || "Cash on Delivery"}
                </small>
              </td>

              <td>
                <span
                  className={`status-pill ${o.status?.toLowerCase()}`}
                >
                  {o.status}
                </span>
              </td>

              <td>
                <select
                  value={o.status}
                  onChange={(e) =>
                    onStatus(o._id, e.target.value)
                  }
                  disabled={!onStatus}
                >
                  {[
                    "Pending",
                    "Confirmed",
                    "Shipped",
                    "Delivered",
                    "Cancelled"
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </td>

              {onDelete && (
                <td>
                  <button
                    type="button"
                    className="table-action danger"
                    onClick={() => onDelete(o._id)}
                    title="Delete order"
                  >
                    <Trash2 size={17} />
                  </button>
                </td>
              )}
            </tr>
          ))}

          {!orders.length && (
            <tr>
              <td colSpan={onDelete ? 7 : 6}>
                No orders yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
