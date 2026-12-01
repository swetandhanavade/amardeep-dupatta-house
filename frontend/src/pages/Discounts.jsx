import "./Discounts.css";
import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Tag, RefreshCw, X } from "lucide-react";
import api from "../api";

const emptyCoupon = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  minimumOrder: "0",
  maximumDiscount: "",
  startDate: "",
  expiryDate: "",
  usageLimit: "",
  isActive: true
};

export default function Discounts() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(emptyCoupon);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const loadCoupons = async () => {
    setLoading(true);

    try {
      const res = await api.get("/coupons");
      setCoupons(res.data.coupons || []);
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Could not load coupons. Backend API may not be connected yet."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyCoupon);
    setShowForm(true);
    setMessage("");
  };

  const openEdit = (coupon) => {
    setEditing(coupon._id);

    setForm({
      code: coupon.code || "",
      discountType: coupon.discountType || "percentage",
      discountValue: coupon.discountValue ?? "",
      minimumOrder: coupon.minimumOrder ?? "0",
      maximumDiscount: coupon.maximumDiscount ?? "",
      startDate: coupon.startDate
        ? coupon.startDate.slice(0, 10)
        : "",
      expiryDate: coupon.expiryDate
        ? coupon.expiryDate.slice(0, 10)
        : "",
      usageLimit: coupon.usageLimit ?? "",
      isActive: coupon.isActive !== false
    });

    setShowForm(true);
    setMessage("");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((old) => ({
      ...old,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const saveCoupon = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      discountValue: Number(form.discountValue),
      minimumOrder: Number(form.minimumOrder || 0),
      maximumDiscount:
        form.maximumDiscount === ""
          ? null
          : Number(form.maximumDiscount),
      usageLimit:
        form.usageLimit === ""
          ? null
          : Number(form.usageLimit)
    };

    try {
      if (editing) {
        await api.put(`/coupons/${editing}`, payload);
        setMessage("Coupon updated successfully.");
      } else {
        await api.post("/coupons", payload);
        setMessage("Coupon created successfully.");
      }

      setShowForm(false);
      setForm(emptyCoupon);
      setEditing(null);

      await loadCoupons();
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Could not save coupon. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteCoupon = async (id) => {
    if (!window.confirm("Delete this coupon permanently?")) {
      return;
    }

    try {
      await api.delete(`/coupons/${id}`);
      setMessage("Coupon deleted successfully.");
      await loadCoupons();
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Could not delete coupon."
      );
    }
  };

  const toggleCoupon = async (coupon) => {
    try {
      await api.patch(`/coupons/${coupon._id}`, {
        isActive: !coupon.isActive
      });

      setMessage("Coupon status updated.");
      await loadCoupons();
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Could not update coupon status."
      );
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activeCoupons = coupons.filter((c) => {
    const expiry = c.expiryDate
      ? new Date(c.expiryDate)
      : null;

    return (
      c.isActive &&
      (!expiry || expiry >= today)
    );
  });

  const expiredCoupons = coupons.filter((c) => {
    return c.expiryDate && new Date(c.expiryDate) < today;
  });

  const filteredCoupons = coupons.filter((c) =>
    c.code?.toLowerCase().includes(search.toLowerCase())
  );

  const money = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  return (
    <div className="discounts-page">

      {/* SUMMARY */}
      <div className="stats-grid">

        <div>
          <Tag />
          <span>Total coupons</span>
          <b>{coupons.length}</b>
        </div>

        <div>
          <Tag />
          <span>Active coupons</span>
          <b>{activeCoupons.length}</b>
        </div>

        <div>
          <Tag />
          <span>Expired coupons</span>
          <b>{expiredCoupons.length}</b>
        </div>

      </div>

      {/* MAIN PANEL */}
      <section className="admin-panel">

        <div className="panel-head">

          <div>
            <h2>Discounts & Coupons</h2>
            <p>Manage promotional offers for your customers.</p>
          </div>

          <button
            className="admin-primary"
            onClick={openCreate}
          >
            <Plus size={17} />
            Create coupon
          </button>

        </div>

        {message && (
          <div className="admin-message">
            {message}
          </div>
        )}

        {/* SEARCH */}
        <div className="discount-toolbar">

          <input
            type="search"
            placeholder="Search coupon code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button onClick={loadCoupons}>
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

        {/* COUPON TABLE */}
        <div className="table-wrap">

          <table className="admin-table">

            <thead>
              <tr>
                <th>Coupon code</th>
                <th>Discount</th>
                <th>Minimum order</th>
                <th>Expiry date</th>
                <th>Usage limit</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredCoupons.map((coupon) => {

                const expired =
                  coupon.expiryDate &&
                  new Date(coupon.expiryDate) < today;

                return (
                  <tr key={coupon._id}>

                    <td>
                      <b className="coupon-code">
                        {coupon.code}
                      </b>
                    </td>

                    <td>
                      <b>
                        {coupon.discountType === "percentage"
                          ? `${coupon.discountValue}% OFF`
                          : `₹${money(coupon.discountValue)} OFF`}
                      </b>

                      {coupon.maximumDiscount && (
                        <small>
                          Max ₹{money(coupon.maximumDiscount)}
                        </small>
                      )}
                    </td>

                    <td>
                      ₹{money(coupon.minimumOrder)}
                    </td>

                    <td>
                      {coupon.expiryDate
                        ? new Date(
                            coupon.expiryDate
                          ).toLocaleDateString("en-IN")
                        : "No expiry"}
                    </td>

                    <td>
                      {coupon.usageLimit || "Unlimited"}
                    </td>

                    <td>
                      <button
                        className={`coupon-status ${
                          expired
                            ? "expired"
                            : coupon.isActive
                            ? "active"
                            : "inactive"
                        }`}
                        onClick={() => toggleCoupon(coupon)}
                        disabled={!!expired}
                      >
                        {expired
                          ? "Expired"
                          : coupon.isActive
                          ? "Active"
                          : "Inactive"}
                      </button>
                    </td>

                    <td>

                      <button
                        className="table-action"
                        title="Edit coupon"
                        onClick={() => openEdit(coupon)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="table-action danger"
                        title="Delete coupon"
                        onClick={() => deleteCoupon(coupon._id)}
                      >
                        <Trash2 size={16} />
                      </button>

                    </td>

                  </tr>
                );
              })}

              {!filteredCoupons.length && (
                <tr>
                  <td colSpan="7">
                    {loading
                      ? "Loading coupons..."
                      : "No coupons found. Create your first coupon."}
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </section>

      {/* CREATE / EDIT FORM */}
      {showForm && (

        <div className="coupon-modal-overlay">

          <div className="coupon-modal">

            <div className="coupon-modal-header">

              <div>
                <h2>
                  {editing
                    ? "Edit coupon"
                    : "Create new coupon"}
                </h2>

                <p>
                  Configure your promotional discount.
                </p>
              </div>

              <button
                type="button"
                className="coupon-close"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>

            </div>

            <form onSubmit={saveCoupon}>

              <div className="coupon-form-grid">

                <label>
                  Coupon code

                  <input
                    name="code"
                    required
                    value={form.code}
                    onChange={handleChange}
                    placeholder="e.g. AMARDEEP10"
                    style={{
                      textTransform: "uppercase"
                    }}
                  />
                </label>

                <label>
                  Discount type

                  <select
                    name="discountType"
                    value={form.discountType}
                    onChange={handleChange}
                  >
                    <option value="percentage">
                      Percentage (%)
                    </option>

                    <option value="fixed">
                      Fixed amount (₹)
                    </option>
                  </select>
                </label>

                <label>
                  Discount value

                  <input
                    name="discountValue"
                    type="number"
                    min="1"
                    required
                    value={form.discountValue}
                    onChange={handleChange}
                    placeholder={
                      form.discountType === "percentage"
                        ? "10"
                        : "500"
                    }
                  />
                </label>

                <label>
                  Minimum order value (₹)

                  <input
                    name="minimumOrder"
                    type="number"
                    min="0"
                    value={form.minimumOrder}
                    onChange={handleChange}
                    placeholder="1000"
                  />
                </label>

                {form.discountType === "percentage" && (
                  <label>
                    Maximum discount (₹)

                    <input
                      name="maximumDiscount"
                      type="number"
                      min="0"
                      value={form.maximumDiscount}
                      onChange={handleChange}
                      placeholder="500"
                    />
                  </label>
                )}

                <label>
                  Usage limit

                  <input
                    name="usageLimit"
                    type="number"
                    min="1"
                    value={form.usageLimit}
                    onChange={handleChange}
                    placeholder="Leave blank for unlimited"
                  />
                </label>

                <label>
                  Start date

                  <input
                    name="startDate"
                    type="date"
                    value={form.startDate}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Expiry date

                  <input
                    name="expiryDate"
                    type="date"
                    value={form.expiryDate}
                    onChange={handleChange}
                  />
                </label>

              </div>

              <label className="coupon-active-toggle">

                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                />

                <span>
                  <b>Activate coupon</b>
                  <small>
                    Customers can use this coupon when enabled.
                  </small>
                </span>

              </label>

              <div className="coupon-form-actions">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary"
                  disabled={loading}
                >
                  {loading
                    ? "Saving..."
                    : editing
                    ? "Update coupon"
                    : "Create coupon"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}