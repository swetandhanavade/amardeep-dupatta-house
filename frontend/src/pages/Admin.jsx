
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
  Eye,
  EyeOff,
  Tag,
  Layers,
  LayoutTemplate,
  ChevronDown,
  Palette,
  FileText,
  Search,
  X,
  Menu,
  Truck,
  Bot
} from "lucide-react";
import AdminChatbotPanel from "../components/AdminChatbotPanel";

import api, { imageUrl, uploadImage } from "../api";
import { useStore } from "../context/StoreContext";
import ConfirmModal from "../components/ConfirmModal";
import {
  ORDER_STATUS_OPTIONS,
  getStatusClassName,
  getStatusDisplayLabel
} from "../utils/orderTrackingHelpers";
import Discounts from "./Discounts";
import AdminCategories from "./admin/AdminCategories";
import WebsiteCustomizer from "./admin/WebsiteCustomizer";
import ThemeSettings from "./admin/ThemeSettings";
import ContentManager from "./admin/ContentManager";
import "./admin-profile.css";

const COLLECTIONS = ["New Arrivals", "Best Sellers"];

const blank = {
  name: "",
  category: "Bridal Dupatta",
  collection: "New Arrivals",
  fabric: "",
  craft: "",
  occasion: "",
  description: "",
  price: "",
  compareAtPrice: "",
  image: "",
  images: [],
  stock: "0",
  variations: [],
  featured: false,
  isActive: true
};

const blankVariation = {
  color: "",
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
  "/admin/categories": "categories",
  "/admin/customize": "customize",
  "/admin/theme": "theme",
  "/admin/content": "content",
  "/admin/orders": "orders",
  "/admin/customers": "customers",
  "/admin/profile": "profile",
  "/admin/analytics": "analytics",
  "/admin/discounts": "discounts",
  "/admin/chatbot": "chatbot"
};

const tabToPath = {
  dashboard: "/admin",
  analytics: "/admin/analytics",
  customize: "/admin/customize",
  products: "/admin/products",
  categories: "/admin/categories",
  orders: "/admin/orders",
  customers: "/admin/customers",
  discounts: "/admin/discounts",
  theme: "/admin/theme",
  content: "/admin/content",
  profile: "/admin/profile"
};

const CUSTOMIZE_TABS = [
  { key: "customize", icon: LayoutTemplate, label: "Customize Website" },
  { key: "categories", icon: Layers, label: "Categories" },
  { key: "theme", icon: Palette, label: "Theme Settings" },
  { key: "content", icon: FileText, label: "Content & Pages" }
];

// ==========================================
// ADMIN COMPONENT
// ==========================================

export default function Admin() {
  const { user, login, logout } = useStore();

  const nav = useNavigate();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [tab, setTab] = useState(
    pathToTab[location.pathname] || "dashboard"
  );
  const [customizeMenuOpen, setCustomizeMenuOpen] = useState(() =>
    CUSTOMIZE_TABS.some(
      (item) => item.key === (pathToTab[location.pathname] || "dashboard")
    )
  );

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [customerSearch, setCustomerSearch] = useState("");
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    type: "",
    id: null,
    title: "",
    message: ""
  });

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);

  const [editingOrder, setEditingOrder] = useState(null);
  const [orderForm, setOrderForm] = useState({
    status: "Pending",
    courierName: "",
    trackingNumber: "",
    estimatedDelivery: "",
    location: "Surat, Gujarat",
    trackingNote: "",
    customerName: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    paymentStatus: "pending"
  });
  const [savingOrder, setSavingOrder] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || ""
  });

  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [variationUploading, setVariationUploading] = useState({});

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

  // ==========================================
  // LOAD ADMIN DATA
  // ==========================================

  const load = async () => {
    try {
      const [p, o, c, cat] = await Promise.allSettled([
        api.get("/products/admin/all"),
        api.get("/orders"),
        api.get("/auth/customers"),
        api.get("/categories/admin")
      ]);

      if (p.status === "fulfilled") setProducts(p.value.data.products || []);
      if (o.status === "fulfilled") setOrders(o.value.data.orders || []);
      if (c.status === "fulfilled") setCustomers(c.value.data.customers || []);
      if (cat.status === "fulfilled") setCategories(cat.value.data.categories || []);

      const firstErr = [p, o, c, cat].find((r) => r.status === "rejected");
      if (firstErr) {
        setMessage(
          firstErr.reason?.response?.data?.message ||
          "Some admin data could not be refreshed."
        );
      }
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Could not load admin data."
      );
    }
  };

  // ==========================================
  // CHECK ADMIN LOGIN
  // ==========================================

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

  useEffect(() => {
    if (CUSTOMIZE_TABS.some((item) => item.key === tab)) {
      setCustomizeMenuOpen(true);
    }
  }, [tab]);

  // ==========================================
  // UPDATE TAB WHEN URL CHANGES
  // ==========================================

  useEffect(() => {
    const currentTab = pathToTab[location.pathname];

    if (currentTab) {
      setTab(currentTab);
    }
  }, [location.pathname]);

  // ==========================================
  // NAVIGATE ADMIN PAGES
  // ==========================================

  const openTab = (key) => {
    setTab(key);
    setMessage("");
    setMobileNavOpen(false);
    if (CUSTOMIZE_TABS.some((item) => item.key === key)) {
      setCustomizeMenuOpen(true);
    }

    if (tabToPath[key]) {
      nav(tabToPath[key]);
    }
  };

  // ==========================================
  // EDIT PRODUCT
  // ==========================================

  const startEdit = (p) => {
    setEditing(p._id);

    setForm({
      ...blank,
      ...p,
      // Keep only the two supported collections in the admin form.
      collection: COLLECTIONS.includes(p.collection) ? p.collection : "New Arrivals",
      price: String(p.price ?? ""),
      compareAtPrice: String(p.compareAtPrice ?? ""),
      stock: String(p.stock ?? "0"),
      image: p.image || "",
      images: p.images || [],
      variations: (p.variations || []).map((v) => ({
        ...blankVariation,
        color: v.color || "",
        size: v.size || "",
        price: String(v.price ?? ""),
        compareAtPrice: String(v.compareAtPrice ?? ""),
        stock: String(v.stock ?? "0"),
        image: v.image || "",
        sku: v.sku || "",
        isActive: v.isActive !== false
      }))
    });

    setTab("form");
    setMessage("");
  };

  // ==========================================
  // RESET PRODUCT FORM
  // ==========================================

  const reset = () => {
    setEditing(null);
    setForm({
      ...blank,
      variations: []
    });
    setUploading(false);
    setVariationUploading({});
  };

  // ==========================================
  // ADD VARIATION
  // ==========================================

  const addVariation = () => {
    setForm((old) => ({
      ...old,
      variations: [
        ...(old.variations || []),
        { ...blankVariation }
      ]
    }));
  };

  // ==========================================
  // UPDATE VARIATION
  // ==========================================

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

  // ==========================================
  // DELETE VARIATION
  // ==========================================

  const deleteVariation = (index) => {
    if (!window.confirm("Delete this product variation?")) {
      return;
    }

    setForm((old) => ({
      ...old,
      variations: old.variations.filter((_, i) => i !== index)
    }));
  };

  // ==========================================
  // UPLOAD MAIN PRODUCT IMAGE
  // Cloudinary API: POST /api/upload
  // ==========================================

  const upload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const input = e.target;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Only JPG, PNG and WEBP images are allowed.");
      input.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      input.value = "";
      return;
    }

    const data = new FormData();
    data.append("image", file);

    setUploading(true);
    setMessage("");

    try {
      const response = await api.post("/upload", data);

      const uploadedUrl = response.data?.url;

      if (!uploadedUrl) {
        throw new Error("Server did not return an image URL.");
      }

      setForm((old) => ({
        ...old,
        image: uploadedUrl
      }));

      setMessage("Product image uploaded successfully.");
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        e.message ||
        "Image upload failed."
      );
    } finally {
  setUploading(false);
}
  };

  // ==========================================
  // UPLOAD VARIATION IMAGE
  // ==========================================

  const uploadVariationImage = async (e, index) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const input = e.target;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Only JPG, PNG and WEBP images are allowed.");
      input.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      input.value = "";
      return;
    }

    const data = new FormData();
    data.append("image", file);

    setVariationUploading((old) => ({
      ...old,
      [index]: true
    }));

    setMessage("");

    try {
      const response = await api.post("/upload", data);

      const uploadedUrl = response.data?.url;

      if (!uploadedUrl) {
        throw new Error("Server did not return an image URL.");
      }

      updateVariation(index, "image", uploadedUrl);

      setMessage(
        `Variation ${index + 1} image uploaded successfully.`
      );
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        e.message ||
        "Variation image upload failed."
      );
    } finally {
  setVariationUploading((old) => ({
    ...old,
    [index]: false
  }));
}
  };

  const uploadGalleryImages = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setGalleryUploading(true);
    setMessage("");
    try {
      const urls = [];
      for (const file of files) {
        const url = await uploadImage(file, "products");
        urls.push(url);
      }
      setForm((old) => ({
        ...old,
        images: [...(old.images || []), ...urls]
      }));
      setMessage(`${urls.length} gallery image(s) uploaded.`);
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        err.message ||
        "Gallery upload failed."
      );
    } finally {
      setGalleryUploading(false);
      e.target.value = "";
    }
  };

  // ==========================================
  // SAVE / UPDATE PRODUCT
  // ==========================================

  const save = async (e) => {
    e.preventDefault();

    setBusy(true);
    setMessage("");

    try {
      if (!form.name.trim()) {
        setMessage("Please enter product name.");
        return;
      }

      if (!form.image.trim()) {
        setMessage("Please add a main product image.");
        return;
      }

      if (
        uploading ||
        galleryUploading ||
        Object.values(variationUploading).some(Boolean)
      ) {
        setMessage("Please wait until image uploads finish.");
        return;
      }

      if (
        form.variations.some(
          (v) =>
            !v.color?.trim() ||
            !v.size?.trim() ||
            v.price === "" ||
            Number(v.price) < 0
        )
      ) {
        setMessage(
          "Please complete colour, size and selling price for every variation."
        );
        return;
      }

      const payload = {
        name: form.name.trim(),
        category: form.category,
        collection: COLLECTIONS.includes(form.collection)
          ? form.collection
          : "New Arrivals",
        fabric: (form.fabric || "").trim(),
        craft: (form.craft || "").trim(),
        occasion: (form.occasion || "").trim(),
        description: form.description || "",
        price: Number(form.price || 0),
        compareAtPrice: Number(form.compareAtPrice || 0),
        image: form.image.trim(),
        images: form.images || [],
        stock: Number(form.stock || 0),
        featured: !!form.featured,
        isActive: form.isActive !== false,

        variations: form.variations.map((v) => ({
          color: v.color.trim(),
          size: v.size.trim(),
          price: Number(v.price),
          compareAtPrice: Number(v.compareAtPrice || 0),
          stock: Number(v.stock || 0),
          image: v.image || "",
          sku: v.sku || "",
          isActive: v.isActive !== false
        }))
      };

      if (editing) {
        await api.put(`/products/${editing}`, payload);
        setMessage("Product updated successfully.");
      } else {
        await api.post("/products", payload);
        setMessage("Product added successfully.");
      }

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

  const remove = (id) => {
    setConfirmDelete({
      open: true,
      type: "product",
      id,
      title: "Delete Product",
      message: "Delete this product permanently from your store?"
    });
  };

  const deleteOrder = (id) => {
    setConfirmDelete({
      open: true,
      type: "order",
      id,
      title: "Delete Order",
      message: "Are you sure you want to permanently delete this order?"
    });
  };

  const deleteCustomer = (id) => {
    setConfirmDelete({
      open: true,
      type: "customer",
      id,
      title: "Delete Customer",
      message: "Are you sure you want to permanently delete this customer account?"
    });
  };

  const executeConfirmedDelete = async () => {
    const { type, id } = confirmDelete;
    if (!id) return;
    setBusy(true);
    try {
      if (type === "product") {
        await api.delete(`/products/${id}`);
        setMessage("Product deleted successfully.");
        await load();
      } else if (type === "order") {
        await api.delete(`/orders/${id}`);
        setOrders((old) => old.filter((order) => order._id !== id));
        setCustomerOrders((old) => old.filter((order) => order._id !== id));
        setMessage("Order deleted successfully.");
      } else if (type === "customer") {
        await api.delete(`/auth/customers/${id}`);
        setCustomers((old) => old.filter((customer) => customer._id !== id));
        if (selectedCustomer?._id === id) {
          setSelectedCustomer(null);
          setCustomerOrders([]);
          setTab("customers");
          nav("/admin/customers");
        }
        setMessage("Customer deleted successfully.");
      }
    } catch (e) {
      setMessage(e.response?.data?.message || "Delete failed.");
    } finally {
      setBusy(false);
      setConfirmDelete({ open: false, type: "", id: null, title: "", message: "" });
    }
  };

  const toggleProductActive = async (product) => {
    try {
      const nextActive = product.isActive === false;
      await api.put(`/products/${product._id}`, { isActive: nextActive });
      setProducts((old) =>
        old.map((item) =>
          item._id === product._id ? { ...item, isActive: nextActive } : item
        )
      );
      setMessage(
        `"${product.name}" is now ${nextActive ? "published" : "unpublished"}.`
      );
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not update product visibility.");
    }
  };

  // ==========================================
  // UPDATE ORDER STATUS
  // ==========================================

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

  const openOrderManager = (order) => {
    setEditingOrder(order);
    setOrderForm({
      status: order.status || "Pending",
      courierName: order.courierName || "",
      trackingNumber: order.trackingNumber || "",
      estimatedDelivery: order.estimatedDelivery || "",
      location:
        order.statusHistory?.length > 0
          ? order.statusHistory[order.statusHistory.length - 1].location || "Surat, Gujarat"
          : "Surat, Gujarat",
      trackingNote: order.trackingNote || "",
      customerName: order.customerName || "",
      phone: order.phone || "",
      address: order.address || "",
      city: order.city || "",
      pincode: order.pincode || "",
      paymentStatus: order.paymentStatus || "pending"
    });
  };

  const saveOrderDetails = async (e) => {
    e.preventDefault();
    if (!editingOrder) return;
    setSavingOrder(true);

    try {
      try {
        await api.patch(`/orders/${editingOrder._id}`, orderForm);
      } catch (err) {
        if (err.response?.status === 404) {
          await api.patch(`/orders/${editingOrder._id}/status`, {
            status: orderForm.status,
            courierName: orderForm.courierName,
            trackingNumber: orderForm.trackingNumber,
            estimatedDelivery: orderForm.estimatedDelivery,
            trackingNote: orderForm.trackingNote,
            location: orderForm.location
          });
        } else {
          throw err;
        }
      }

      setMessage("Order details & live tracking updated.");
      setEditingOrder(null);
      await load();

      if (selectedCustomer) {
        const r = await api.get(`/auth/customers/${selectedCustomer._id}`);
        setCustomerOrders(r.data.orders || []);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to update order details.");
    } finally {
      setSavingOrder(false);
    }
  };

  // ==========================================
  // OPEN CUSTOMER DETAILS
  // ==========================================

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

  // ==========================================
  // SAVE ADMIN PROFILE
  // ==========================================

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

  // ==========================================
  // CHANGE ADMIN PASSWORD
  // ==========================================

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

  // ==========================================
  // ADMIN AUTH CHECK
  // ==========================================

  if (!user || user.role !== "admin") {
    return null;
  }

  const titles = {
    dashboard: "Dashboard",
    analytics: "Analytics",
    customize: "Customize Website",
    products: "Product management",
    categories: "Category management",
    orders: "Order management",
    customers: "Registered customers",
    discounts: "Discounts & Coupons",
    theme: "Global Theme Settings",
    content: "Content & Navigation",
    profile: "Admin profile",
    form: editing ? "Edit product" : "Add product",
    "customer-detail": "Customer details"
  };
  const isCustomizeTab = CUSTOMIZE_TABS.some((item) => item.key === tab);

  const categoryOptions = Array.from(
    new Set([
      ...(categories.length > 0
        ? categories.map((c) => c.name)
        : [
            "Bridal Dupatta",
            "Bandhani",
            "Designer Dupatta",
            "Floral Dupatta",
            "White Embroidery",
            "Red Net Dupatta",
            "Party Wear"
          ]),
      ...(form.category ? [form.category] : [])
    ])
  );

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !productSearch.trim() ||
      (p.name || "").toLowerCase().includes(productSearch.trim().toLowerCase()) ||
      (p.category || "").toLowerCase().includes(productSearch.trim().toLowerCase());
    const matchesCat =
      productCategoryFilter === "all" || p.category === productCategoryFilter;
    return matchesSearch && matchesCat;
  });

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      !orderSearch.trim() ||
      (o.customerName || "").toLowerCase().includes(orderSearch.trim().toLowerCase()) ||
      (o.email || "").toLowerCase().includes(orderSearch.trim().toLowerCase()) ||
      o._id.toLowerCase().includes(orderSearch.trim().toLowerCase());
    const matchesStatus =
      orderStatusFilter === "all" || o.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredCustomers = customers.filter((c) => {
    if (!customerSearch.trim()) return true;
    const q = customerSearch.trim().toLowerCase();
    return (
      (c.name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q)
    );
  });

  // ==========================================
  // ADMIN UI
  // ==========================================

  return (
    <div className="admin-shell">

      {/* SIDEBAR */}

      {mobileNavOpen && (
        <button
          type="button"
          className="admin-drawer-overlay"
          aria-label="Close admin menu"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <aside className={`admin-sidebar${mobileNavOpen ? " mobile-open" : ""}`}>
        <Link
          to="/admin"
          className="brand admin-brand"
          onClick={() => {
            setTab("dashboard");
            setMobileNavOpen(false);
          }}
        >
          <img
            src="/amardeep-logo.png"
            alt="Amardeep Dupatta House"
            className="admin-brand-logo"
          />
        </Link>

        <div className="admin-drawer-head">
          <span>Admin Menu</span>
          <button
            type="button"
            className="admin-drawer-close"
            aria-label="Close admin menu"
            onClick={() => setMobileNavOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <button
          type="button"
          className="admin-mobile-menu"
          aria-label={mobileNavOpen ? "Close admin menu" : "Open admin menu"}
          aria-expanded={mobileNavOpen}
          aria-controls="admin-navigation"
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          {mobileNavOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <p className="admin-label">WORKSPACE</p>

        <nav className="admin-navigation" id="admin-navigation" aria-label="Admin navigation">
          {[
            ["dashboard", LayoutDashboard, "Dashboard"],
            ["analytics", BarChart3, "Analytics"]
          ].map(([key, Icon, label]) => (
            <button
              key={key}
              className={`admin-nav-button ${
                tab === key ||
                (key === "customers" && tab === "customer-detail")
                  ? "selected"
                  : ""
              }`}
              onClick={() => openTab(key)}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}

          {[
            ["products", Package, "Products"],
            ["orders", ShoppingCart, "Orders"],
            ["customers", Users, "Customers"],
            ["discounts", Tag, "Discounts"],
          ["chatbot", Bot, "AI Chatbot"],
            ["profile", Pencil, "My profile"]
          ].map(([key, Icon, label]) => (
            <button
              key={key}
              className={`admin-nav-button ${
                tab === key ||
                (key === "customers" && tab === "customer-detail")
                  ? "selected"
                  : ""
              }`}
              onClick={() => openTab(key)}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}

          <div className="admin-customize-group">
            <button
              type="button"
              className={`admin-nav-button admin-customize-toggle ${
                isCustomizeTab ? "selected" : ""
              }`}
              aria-expanded={customizeMenuOpen}
              aria-controls="admin-customize-subnav"
              onClick={() => setCustomizeMenuOpen((open) => !open)}
            >
              <LayoutTemplate size={15} />
              <span>Customize</span>
              <ChevronDown
                size={15}
                className={customizeMenuOpen ? "expanded" : ""}
              />
            </button>
            {customizeMenuOpen && (
              <div
                className="admin-customize-subnav"
                id="admin-customize-subnav"
                aria-label="Customize options"
              >
                {CUSTOMIZE_TABS.map(({ key, icon: Icon, label }) => (
                  <button
                    type="button"
                    key={key}
                    className={`admin-subnav-button ${
                      tab === key ? "selected" : ""
                    }`}
                    onClick={() => openTab(key)}
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="admin-side-bottom">
          <button onClick={load}>
            <RefreshCw size={15} />
            Refresh data
          </button>

          <button
            onClick={() => {
              logout();
              nav("/");
            }}
          >
            <LogOut size={15} />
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
                <Layers />
                <span>Total categories</span>
                <b>{categories.length}</b>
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
                onEditOrder={openOrderManager}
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

        {/* CUSTOMIZE WEBSITE (SHOPIFY-LIKE LIVE EDITOR) */}

        {tab === "customize" && <WebsiteCustomizer />}

        {/* CATEGORIES */}

        {tab === "categories" && (
          <AdminCategories onCategoriesChanged={load} />
        )}

        {/* THEME SETTINGS */}

        {tab === "theme" && <ThemeSettings />}

        {/* CONTENT & PAGES */}

        {tab === "content" && <ContentManager />}

        {/* DISCOUNTS */}

        {tab === "discounts" && <Discounts />}

        {tab === "chatbot" && <AdminChatbotPanel />}

        {/* CUSTOMERS */}

        {tab === "customers" && (
          <section className="admin-panel">
            <div className="panel-head">
              <h2>
                All registered customers ({filteredCustomers.length})
              </h2>
            </div>

            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={15} />
                <input
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customers by name, email or phone..."
                />
              </div>
            </div>

            <CustomerTable
              customers={filteredCustomers}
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
                onEditOrder={openOrderManager}
                onDelete={deleteOrder}
              />
            </section>
          </>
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
              <h2>All products ({filteredProducts.length})</h2>

              <button
                className="admin-primary"
                onClick={() => {
                  reset();
                  setForm((old) => ({
                    ...old,
                    category: categoryOptions[0] || "Bridal Dupatta"
                  }));
                  setTab("form");
                }}
              >
                <Plus size={16} />
                Add product
              </button>
            </div>

            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={15} />
                <input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products..."
                />
              </div>

              <div className="admin-filter-row">
                <select
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                >
                  <option value="all">All categories</option>
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <ProductTable
              products={filteredProducts}
              onEdit={startEdit}
              onDelete={remove}
              onToggleActive={toggleProductActive}
            />
          </section>
        )}

        {/* ADD / EDIT PRODUCT */}

        {tab === "form" && (
          <form
            className="admin-panel product-form"
            onSubmit={save}
          >
            <div className="panel-head">
              <h2>
                {editing
                  ? "Update product details"
                  : "New product details"}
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
                ["stock", "Stock quantity"]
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
                  {categoryOptions.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Collection

                <select
                  required
                  value={COLLECTIONS.includes(form.collection) ? form.collection : "New Arrivals"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      collection: e.target.value
                    })
                  }
                >
                  {COLLECTIONS.map((x) => (
                    <option key={x} value={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label>
                Fabric (optional)
                <input
                  value={form.fabric || ""}
                  placeholder="e.g. Banarasi Silk, Organza, Cotton"
                  onChange={(e) =>
                    setForm({ ...form, fabric: e.target.value })
                  }
                />
              </label>

              <label>
                Work / Craft (optional)
                <input
                  value={form.craft || ""}
                  placeholder="e.g. Zari, Bandhani, Phulkari"
                  onChange={(e) =>
                    setForm({ ...form, craft: e.target.value })
                  }
                />
              </label>

              <label>
                Occasion (optional)
                <input
                  value={form.occasion || ""}
                  placeholder="e.g. Bridal, Festive, Casual"
                  onChange={(e) =>
                    setForm({ ...form, occasion: e.target.value })
                  }
                />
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

              {/* MAIN IMAGE URL */}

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
                  placeholder="Paste a direct image URL or upload below"
                />
              </label>

              {/* MAIN IMAGE UPLOAD */}

              <label className="upload-field">
                <Upload size={17} />

                {uploading
                  ? "Uploading image..."
                  : "Upload main product image"}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploading}
                  onChange={upload}
                />
              </label>
            </div>

            {/* MAIN IMAGE PREVIEW */}

            {form.image && (
              <div className="variation-preview-wrap">
                <span>Product image preview</span>

                <img
                  className="admin-preview"
                  src={imageUrl(form.image)}
                  alt="Product preview"
                  onError={(e) => {
                    e.currentTarget.style.opacity = "0.35";
                  }}
                />
              </div>
            )}

            {/* ADDITIONAL GALLERY IMAGES */}
            <div className="variation-preview-wrap" style={{ marginTop: 18 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 10
                }}
              >
                <span>Additional gallery images ({(form.images || []).length})</span>
                <label className="upload-field" style={{ padding: "8px 14px", margin: 0 }}>
                  <Upload size={15} />
                  {galleryUploading ? "Uploading..." : "Upload Gallery Images"}
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    disabled={galleryUploading}
                    onChange={uploadGalleryImages}
                  />
                </label>
              </div>

              {(form.images || []).length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {form.images.map((img, idx) => (
                    <div
                      key={`${img}-${idx}`}
                      style={{
                        position: "relative",
                        width: 84,
                        height: 84,
                        border: "1px solid #e5d9cc",
                        borderRadius: 6,
                        overflow: "hidden"
                      }}
                    >
                      <img
                        src={imageUrl(img)}
                        alt={`Gallery ${idx + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((old) => ({
                            ...old,
                            images: old.images.filter((_, i) => i !== idx)
                          }))
                        }
                        style={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          width: 22,
                          height: 22,
                          borderRadius: "50%",
                          border: 0,
                          background: "rgba(40,16,26,0.85)",
                          color: "#fff",
                          display: "grid",
                          placeItems: "center",
                          padding: 0
                        }}
                        title="Remove gallery image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* PRODUCT VARIATIONS */}

            <section className="variation-admin-section">
              <div className="variation-admin-heading">
                <div>
                  <h3>Product Variations</h3>

                  <p>
                    Add different colours, sizes, prices, stock quantities and images for this product.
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
                    Click "Add Variation" to add colour, size and price options.
                  </small>
                </div>
              ) : (
                form.variations.map((variation, index) => (
                  <div
                    className="variation-admin-card"
                    key={variation._id || index}
                  >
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
                            updateVariation(
                              index,
                              "color",
                              e.target.value
                            )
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
                            updateVariation(
                              index,
                              "size",
                              e.target.value
                            )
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
                            updateVariation(
                              index,
                              "price",
                              e.target.value
                            )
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
                            updateVariation(
                              index,
                              "compareAtPrice",
                              e.target.value
                            )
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
                            updateVariation(
                              index,
                              "stock",
                              e.target.value
                            )
                          }
                        />
                      </label>

                      <label>
                        SKU / Product Code

                        <input
                          value={variation.sku}
                          placeholder="Example: ADH-PINK-SILK"
                          onChange={(e) =>
                            updateVariation(
                              index,
                              "sku",
                              e.target.value
                            )
                          }
                        />
                      </label>

                      {/* VARIATION IMAGE URL */}

                      <label className="wide">
                        Variation Image URL

                        <input
                          value={variation.image}
                          placeholder="Paste variation image URL"
                          onChange={(e) =>
                            updateVariation(
                              index,
                              "image",
                              e.target.value
                            )
                          }
                        />
                      </label>

                      {/* VARIATION IMAGE UPLOAD */}

                      <label className="upload-field">
                        <Upload size={17} />

                        {variationUploading[index]
                          ? "Uploading..."
                          : "Upload variation image"}

                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          disabled={!!variationUploading[index]}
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
                            updateVariation(
                              index,
                              "isActive",
                              e.target.checked
                            )
                          }
                        />

                        Variation available on website
                      </label>
                    </div>

                    {/* VARIATION IMAGE PREVIEW */}

                    {variation.image && (
                      <div className="variation-preview-wrap">
                        <span>Variation image preview</span>

                        <img
                          className="variation-admin-preview"
                          src={imageUrl(variation.image)}
                          alt={`${variation.color} ${variation.size}`}
                          onError={(e) => {
                            e.currentTarget.style.opacity = "0.35";
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))
              )}
            </section>

            {/* PRODUCT OPTIONS */}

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

            {/* SAVE / UPDATE BUTTON */}

            <button
              type="submit"
              disabled={
                busy ||
                uploading ||
                galleryUploading ||
                Object.values(variationUploading).some(Boolean)
              }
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
              <h2>Customer orders ({filteredOrders.length})</h2>
            </div>

            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={15} />
                <input
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search orders by ID, name or email..."
                />
              </div>

              <div className="admin-filter-row">
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                >
                  <option value="all">All statuses</option>
                  {ORDER_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <OrderTable
              orders={filteredOrders}
              onStatus={status}
              onEditOrder={openOrderManager}
              onDelete={deleteOrder}
            />
          </section>
        )}
      </main>

      {editingOrder && (
        <div
          className="coupon-modal-overlay"
          onClick={() => !savingOrder && setEditingOrder(null)}
        >
          <div
            className="coupon-modal order-manage-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="coupon-modal-header">
              <div>
                <h2>
                  Manage Order #{String(editingOrder._id).slice(-7).toUpperCase()}
                </h2>
                <p>
                  Update order status, courier tracking, and delivery details shown
                  to the customer.
                </p>
              </div>
              <button
                type="button"
                className="coupon-close"
                onClick={() => setEditingOrder(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveOrderDetails}>
              <div className="coupon-form-grid">
                <label>
                  Order Status
                  <select
                    value={orderForm.status}
                    onChange={(e) =>
                      setOrderForm({ ...orderForm, status: e.target.value })
                    }
                  >
                    {ORDER_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Payment Status
                  <select
                    value={orderForm.paymentStatus}
                    onChange={(e) =>
                      setOrderForm({
                        ...orderForm,
                        paymentStatus: e.target.value
                      })
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </label>

                <label>
                  Courier Partner
                  <input
                    placeholder="e.g. Delhivery, BlueDart, DTDC"
                    value={orderForm.courierName}
                    onChange={(e) =>
                      setOrderForm({
                        ...orderForm,
                        courierName: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Tracking / AWB Number
                  <input
                    placeholder="e.g. DLH983412009"
                    value={orderForm.trackingNumber}
                    onChange={(e) =>
                      setOrderForm({
                        ...orderForm,
                        trackingNumber: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Estimated Delivery
                  <input
                    placeholder="e.g. 16 Dec 2026"
                    value={orderForm.estimatedDelivery}
                    onChange={(e) =>
                      setOrderForm({
                        ...orderForm,
                        estimatedDelivery: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Current Hub / Location
                  <input
                    placeholder="e.g. Surat Dispatch Hub"
                    value={orderForm.location}
                    onChange={(e) =>
                      setOrderForm({ ...orderForm, location: e.target.value })
                    }
                  />
                </label>

                <label className="full-width">
                  Customer Tracking Update Note
                  <input
                    placeholder="e.g. Dispatched via express air parcel with bridal gift box."
                    value={orderForm.trackingNote}
                    onChange={(e) =>
                      setOrderForm({
                        ...orderForm,
                        trackingNote: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Customer Name
                  <input
                    required
                    value={orderForm.customerName}
                    onChange={(e) =>
                      setOrderForm({
                        ...orderForm,
                        customerName: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    required
                    value={orderForm.phone}
                    onChange={(e) =>
                      setOrderForm({ ...orderForm, phone: e.target.value })
                    }
                  />
                </label>

                <label className="full-width">
                  Delivery Address
                  <input
                    required
                    value={orderForm.address}
                    onChange={(e) =>
                      setOrderForm({ ...orderForm, address: e.target.value })
                    }
                  />
                </label>

                <label>
                  City
                  <input
                    required
                    value={orderForm.city}
                    onChange={(e) =>
                      setOrderForm({ ...orderForm, city: e.target.value })
                    }
                  />
                </label>

                <label>
                  PIN Code
                  <input
                    required
                    value={orderForm.pincode}
                    onChange={(e) =>
                      setOrderForm({ ...orderForm, pincode: e.target.value })
                    }
                  />
                </label>
              </div>

              <div className="coupon-form-actions">
                <button
                  type="button"
                  className="coupon-cancel"
                  onClick={() => setEditingOrder(null)}
                  disabled={savingOrder}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="coupon-save"
                  disabled={savingOrder}
                >
                  {savingOrder ? "Saving..." : "Save & Update Tracking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmDelete.open}
        title={confirmDelete.title}
        message={confirmDelete.message}
        confirmLabel="Delete"
        busy={busy}
        onCancel={() =>
          setConfirmDelete({
            open: false,
            type: "",
            id: null,
            title: "",
            message: ""
          })
        }
        onConfirm={executeConfirmedDelete}
      />
    </div>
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

function ProductTable({ products, onEdit, onDelete, onToggleActive }) {
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Variations</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.map((p) => (
            <tr key={p._id}>
              <td>
                <div className="table-product">
                  <img
                    src={imageUrl(p.image)}
                    alt={p.name}
                  />

                  <div>
                    <span>{p.name}</span>
                    {p.featured && (
                      <small style={{ color: "#9a6b16", fontWeight: 600 }}>
                        ★ Featured
                      </small>
                    )}
                  </div>
                </div>
              </td>

              <td>{p.category}</td>

              <td>
                ₹{Number(p.price).toLocaleString("en-IN")}
              </td>

              <td>{p.stock}</td>

              <td>
                <button
                  type="button"
                  onClick={() => onToggleActive && onToggleActive(p)}
                  className={`admin-badge ${
                    p.isActive !== false ? "active" : "inactive"
                  }`}
                  style={{ border: 0, cursor: "pointer" }}
                  title="Click to toggle Published / Unpublished"
                >
                  {p.isActive !== false ? "Published" : "Unpublished"}
                </button>
              </td>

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
              <td colSpan="7">
                No products match your filter.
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

function OrderTable({ orders, onStatus, onEditOrder, onDelete }) {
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
            {(onEditOrder || onDelete) && <th>Action</th>}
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

                {o.trackingNumber && (
                  <small>
                    {o.courierName ? `${o.courierName}: ` : "AWB: "}
                    {o.trackingNumber}
                  </small>
                )}
              </td>

              <td>
                <span
                  className={`status-pill ${getStatusClassName(o.status)}`}
                >
                  {getStatusDisplayLabel(o.status)}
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
                  {ORDER_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </td>

              {(onEditOrder || onDelete) && (
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {onEditOrder && (
                      <button
                        type="button"
                        className="table-action"
                        onClick={() => onEditOrder(o)}
                        title="Manage tracking & order details"
                      >
                        <Truck size={17} />
                      </button>
                    )}

                    {onDelete && (
                      <button
                        type="button"
                        className="table-action danger"
                        onClick={() => onDelete(o._id)}
                        title="Delete order"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}

          {!orders.length && (
            <tr>
              <td colSpan={onEditOrder || onDelete ? 7 : 6}>
                No orders yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
