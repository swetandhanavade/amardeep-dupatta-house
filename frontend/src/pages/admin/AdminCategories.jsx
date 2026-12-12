import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import api, { imageUrl, uploadImage } from "../../api";
import ConfirmModal from "../../components/ConfirmModal";
import { useSiteConfig } from "../../context/SiteConfigContext";
import "./admin-modules.css";

const EMPTY_CATEGORY = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  image: "",
  displayOrder: 0,
  isActive: true,
  showInHeader: true,
};

export default function AdminCategories({ onCategoriesChanged }) {
  const { refreshSiteConfig } = useSiteConfig();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get("/categories/admin");
      setCategories(res.data?.categories || []);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to load categories.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_CATEGORY,
      displayOrder: categories.length + 1,
    });
    setFormOpen(true);
    setFeedback({ type: "", text: "" });
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name || "",
      slug: cat.slug || "",
      tagline: cat.tagline || "",
      description: cat.description || "",
      image: cat.image || "",
      displayOrder: cat.displayOrder ?? 0,
      isActive: cat.isActive !== false,
      showInHeader: cat.showInHeader !== false,
    });
    setFormOpen(true);
    setFeedback({ type: "", text: "" });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, "categories");
      setForm((prev) => ({ ...prev, image: url }));
      setFeedback({ type: "success", text: "Category image uploaded." });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err.response?.data?.message || err.message || "Image upload failed.",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFeedback({ type: "", text: "" });

    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        setFeedback({
          type: "success",
          text: "Category updated successfully.",
        });
      } else {
        await api.post("/categories", form);
        setFeedback({
          type: "success",
          text: "Category created successfully.",
        });
      }
      setFormOpen(false);
      setEditingId(null);
      await loadCategories();
      await refreshSiteConfig();
      if (onCategoriesChanged) onCategoriesChanged();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Unable to save category.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const updatedWithOrder = reordered.map((c, idx) => ({
      ...c,
      displayOrder: idx + 1,
    }));
    setCategories(updatedWithOrder);

    try {
      await api.patch("/categories/reorder", {
        items: updatedWithOrder.map((c) => ({
          id: c._id,
          displayOrder: c.displayOrder,
        })),
      });
      await refreshSiteConfig();
      if (onCategoriesChanged) onCategoriesChanged();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to update display order.",
      });
      loadCategories();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await api.delete(`/categories/${deleteTarget._id}`);
      setFeedback({
        type: "success",
        text: `Category "${deleteTarget.name}" deleted.`,
      });
      setDeleteTarget(null);
      await loadCategories();
      await refreshSiteConfig();
      if (onCategoriesChanged) onCategoriesChanged();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Could not delete category.",
      });
      setDeleteTarget(null);
    } finally {
      setBusy(false);
    }
  };

  const filtered = categories.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.description || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-module-stack">
      {feedback.text && (
        <div className={`admin-alert ${feedback.type}`} role="status">
          {feedback.text}
        </div>
      )}

      {formOpen && (
        <form className="admin-panel" onSubmit={handleSubmit}>
          <div className="panel-head">
            <h2>{editingId ? "Edit category" : "Create category"}</h2>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setFormOpen(false)}
            >
              <X size={15} />
              Cancel
            </button>
          </div>

          <div className="admin-form-grid">
            <label>
              Category name *
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Banarasi Silk"
              />
            </label>

            <label>
              URL slug (auto if blank)
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="banarasi-silk"
              />
            </label>

            <label>
              Short tagline
              <input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                placeholder="e.g. Katan Silk & Zari"
              />
            </label>

            <label>
              Display order
              <input
                type="number"
                value={form.displayOrder}
                onChange={(e) =>
                  setForm({ ...form, displayOrder: Number(e.target.value) })
                }
              />
            </label>

            <label className="wide">
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe this category for storefront collections..."
              />
            </label>

            <label className="wide">
              Category image URL
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://... or upload below"
              />
            </label>

            <label className="upload-field">
              <Upload size={17} />
              {uploading ? "Uploading..." : "Upload category image"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={uploading}
                onChange={handleImageUpload}
              />
            </label>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                />
                Published on storefront
              </label>

              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.showInHeader}
                  onChange={(e) =>
                    setForm({ ...form, showInHeader: e.target.checked })
                  }
                />
                Show in navigation menus
              </label>
            </div>
          </div>

          {form.image && (
            <div className="variation-preview-wrap">
              <span>Image preview</span>
              <img
                className="admin-preview"
                src={imageUrl(form.image)}
                alt={form.name || "Category"}
              />
            </div>
          )}

          <div style={{ marginTop: 18 }}>
            <button
              type="submit"
              className="admin-primary"
              disabled={busy || uploading}
            >
              {busy
                ? "SAVING..."
                : editingId
                  ? "UPDATE CATEGORY"
                  : "CREATE CATEGORY"}
            </button>
          </div>
        </form>
      )}

      <section className="admin-panel">
        <div className="panel-head">
          <h2>Categories ({categories.length})</h2>
          <button type="button" className="admin-primary" onClick={openCreate}>
            <Plus size={16} />
            Add category
          </button>
        </div>

        <div className="admin-toolbar">
          <div className="admin-search-box">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
            />
          </div>
        </div>

        {loading ? (
          <p>Loading categories...</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Category</th>
                  <th>Tagline</th>
                  <th>Products</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((cat, idx) => (
                  <tr key={cat._id}>
                    <td>
                      <div className="admin-inline-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          disabled={Boolean(search) || idx === 0}
                          onClick={() => handleMove(idx, -1)}
                          title="Move up"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          disabled={
                            Boolean(search) || idx === filtered.length - 1
                          }
                          onClick={() => handleMove(idx, 1)}
                          title="Move down"
                        >
                          <ArrowDown size={14} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="table-product">
                        <img src={imageUrl(cat.image)} alt={cat.name} />
                        <div>
                          <b>{cat.name}</b>
                          <small>/{cat.slug}</small>
                        </div>
                      </div>
                    </td>
                    <td>{cat.tagline || "—"}</td>
                    <td>{cat.productCount ?? 0}</td>
                    <td>
                      <span
                        className={`admin-badge ${
                          cat.isActive !== false ? "active" : "inactive"
                        }`}
                      >
                        {cat.isActive !== false ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className="admin-inline-actions">
                        <button
                          type="button"
                          className="table-action"
                          onClick={() => openEdit(cat)}
                          title="Edit category"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="table-action danger"
                          onClick={() => setDeleteTarget(cat)}
                          title="Delete category"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="6">No categories found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? Categories currently assigned to products cannot be deleted until products are reassigned.`
            : ""
        }
        confirmLabel="Delete Category"
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}