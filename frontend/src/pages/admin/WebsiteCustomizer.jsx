import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Upload
} from "lucide-react";
import api, { imageUrl, uploadImage } from "../../api";
import ConfirmModal from "../../components/ConfirmModal";
import { useSiteConfig } from "../../context/SiteConfigContext";
import { SECTION_TEMPLATES } from "./SectionTemplates";
import "./admin-modules.css";
import "./WebsiteCustomizer.css";

export default function WebsiteCustomizer() {
  const { refreshSiteConfig } = useSiteConfig();

  const iframeRef = useRef(null);

  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastPublishedAt, setLastPublishedAt] = useState(null);

  const [viewport, setViewport] = useState("desktop");
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [quickThemeOpen, setQuickThemeOpen] = useState(false);

  const [uploadingKey, setUploadingKey] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [confirmState, setConfirmState] = useState({
    open: false,
    action: null,
    sectionId: null,
    title: "",
    message: "",
    confirmLabel: "Confirm"
  });

  const postPreviewToIframe = useCallback((nextDraft) => {
    if (!nextDraft || !iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(
      { type: "AMARDEEP_PREVIEW_UPDATE", config: nextDraft },
      window.location.origin
    );
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/site/admin")
      .then((res) => {
        if (!active) return;
        setDraft(res.data?.draft || null);
        setLastPublishedAt(res.data?.lastPublishedAt || null);
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: "error",
            text: err.response?.data?.message || "Failed to load customizer."
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync preview whenever draft changes or iframe signals readiness
  useEffect(() => {
    if (draft) {
      postPreviewToIframe(draft);
    }
  }, [draft, postPreviewToIframe]);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "AMARDEEP_PREVIEW_READY" && draft) {
        postPreviewToIframe(draft);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [draft, postPreviewToIframe]);

  const mutateDraft = (updater) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = typeof updater === "function" ? updater(prev) : updater;
      return next;
    });
    setHasUnsavedChanges(true);
  };

  const sections = draft?.homepageSections || [];
  const selectedSection = sections.find((s) => s.id === selectedSectionId) || null;

  const updateSection = (id, patch) => {
    mutateDraft((prev) => ({
      ...prev,
      homepageSections: (prev.homepageSections || []).map((sec) =>
        sec.id === id ? { ...sec, ...patch } : sec
      )
    }));
  };

  const updateSectionSettings = (id, settingsPatch) => {
    mutateDraft((prev) => ({
      ...prev,
      homepageSections: (prev.homepageSections || []).map((sec) =>
        sec.id === id
          ? { ...sec, settings: { ...(sec.settings || {}), ...settingsPatch } }
          : sec
      )
    }));
  };

  const moveSection = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    mutateDraft((prev) => {
      const list = [...(prev.homepageSections || [])];
      const [moved] = list.splice(index, 1);
      list.splice(target, 0, moved);
      return { ...prev, homepageSections: list };
    });
  };

  const addSection = (template) => {
    const created = template.create();
    mutateDraft((prev) => {
      const list = [...(prev.homepageSections || [])];
      const footerIdx = list.findIndex((s) => s.type === "footer");
      if (footerIdx >= 0 && created.type !== "footer") {
        list.splice(footerIdx, 0, created);
      } else {
        list.push(created);
      }
      return { ...prev, homepageSections: list };
    });
    setShowAddPicker(false);
    setSelectedSectionId(created.id);
    setQuickThemeOpen(false);
  };

  const requestDeleteSection = (sec) => {
    setConfirmState({
      open: true,
      action: "delete-section",
      sectionId: sec.id,
      title: "Delete Section",
      message: `Remove "${sec.title || sec.type}" from the homepage layout? You can still Save Draft or Publish afterwards.`,
      confirmLabel: "Remove Section"
    });
  };

  const requestDiscardDraft = () => {
    setConfirmState({
      open: true,
      action: "discard-draft",
      sectionId: null,
      title: "Discard Draft Changes",
      message: "Reset all unpublished edits back to what is currently live on your website?",
      confirmLabel: "Discard Draft"
    });
  };

  const handleConfirmedAction = async () => {
    if (confirmState.action === "delete-section" && confirmState.sectionId) {
      const targetId = confirmState.sectionId;
      mutateDraft((prev) => ({
        ...prev,
        homepageSections: (prev.homepageSections || []).filter(
          (s) => s.id !== targetId
        )
      }));
      if (selectedSectionId === targetId) setSelectedSectionId(null);
      setConfirmState((prev) => ({ ...prev, open: false }));
      return;
    }

    if (confirmState.action === "discard-draft") {
      setSaving(true);
      try {
        const res = await api.post("/site/reset-draft");
        setDraft(res.data?.draft || null);
        setSelectedSectionId(null);
        setHasUnsavedChanges(false);
        setFeedback({
          type: "success",
          text: "Draft restored to current live website."
        });
      } catch (err) {
        setFeedback({
          type: "error",
          text: err.response?.data?.message || "Unable to discard draft."
        });
      } finally {
        setSaving(false);
        setConfirmState((prev) => ({ ...prev, open: false }));
      }
    }
  };

  const handleSaveDraft = async () => {
    if (!draft) return;
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await api.put("/site/draft", draft);
      setDraft(res.data?.draft || draft);
      setHasUnsavedChanges(false);
      setFeedback({
        type: "success",
        text: "Draft saved! Public visitors will not see changes until you click Publish."
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to save draft."
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!draft) return;
    setPublishing(true);
    setFeedback({ type: "", text: "" });
    try {
      await api.put("/site/draft", draft);
      const res = await api.post("/site/publish", draft);
      setDraft(res.data?.draft || draft);
      setLastPublishedAt(res.data?.lastPublishedAt || new Date().toISOString());
      setHasUnsavedChanges(false);
      await refreshSiteConfig();
      setFeedback({
        type: "success",
        text: "Published! Your updates are now live on the website."
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to publish changes."
      });
    } finally {
      setPublishing(false);
    }
  };

  const uploadSectionImage = async (file, key, onUploaded) => {
    if (!file) return;
    setUploadingKey(key);
    try {
      const url = await uploadImage(file, "sections");
      onUploaded(url);
      setFeedback({ type: "success", text: "Image uploaded to preview." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || err.message || "Image upload failed."
      });
    } finally {
      setUploadingKey("");
    }
  };

  if (loading || !draft) {
    return (
      <section className="admin-panel">
        <p>{loading ? "Loading Website Customizer..." : "Customizer unavailable."}</p>
      </section>
    );
  }

  return (
    <div className="customizer-shell">
      {/* TOP BAR */}
      <div className="customizer-topbar">
        <div className="customizer-status">
          <span className={`admin-badge ${hasUnsavedChanges ? "draft" : "active"}`}>
            {hasUnsavedChanges ? "Unsaved Draft Edits" : "Draft Synced"}
          </span>
          {lastPublishedAt && (
            <small style={{ color: "#74665f", fontSize: 11.5 }}>
              Last published:{" "}
              {new Date(lastPublishedAt).toLocaleString("en-IN")}
            </small>
          )}
        </div>

        <div className="customizer-viewport-group" role="group" aria-label="Preview size">
          <button
            type="button"
            className={`viewport-btn ${viewport === "desktop" ? "active" : ""}`}
            onClick={() => setViewport("desktop")}
          >
            <Monitor size={14} />
            Desktop
          </button>
          <button
            type="button"
            className={`viewport-btn ${viewport === "tablet" ? "active" : ""}`}
            onClick={() => setViewport("tablet")}
          >
            <Tablet size={14} />
            Tablet
          </button>
          <button
            type="button"
            className={`viewport-btn ${viewport === "mobile" ? "active" : ""}`}
            onClick={() => setViewport("mobile")}
          >
            <Smartphone size={14} />
            Mobile
          </button>
        </div>

        <div className="customizer-actions">
          <button
            type="button"
            className="admin-btn-secondary"
            onClick={requestDiscardDraft}
            disabled={saving || publishing}
          >
            <RotateCcw size={14} />
            Discard Draft
          </button>

          <button
            type="button"
            className="admin-btn-secondary"
            onClick={handleSaveDraft}
            disabled={saving || publishing}
          >
            <Save size={14} />
            {saving ? "Saving..." : "Save Draft"}
          </button>

          <button
            type="button"
            className="admin-primary"
            onClick={handlePublish}
            disabled={saving || publishing}
          >
            <Check size={14} />
            {publishing ? "Publishing..." : "Publish Changes"}
          </button>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`admin-alert ${feedback.type}`}
          style={{ marginBottom: 0 }}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      {/* SPLIT-SCREEN WORKSPACE */}
      <div className="customizer-workspace">
        {/* LEFT PANE: CONTROLS & SECTION EDITOR */}
        <aside className="customizer-sidebar">
          <div className="customizer-sidebar-head">
            {selectedSection ? (
              <>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  style={{ padding: "6px 10px" }}
                  onClick={() => setSelectedSectionId(null)}
                >
                  <ArrowLeft size={14} />
                  Sections
                </button>
                <h3 style={{ flex: 1, textAlign: "right", fontSize: 13.5 }}>
                  {selectedSection.title}
                </h3>
              </>
            ) : quickThemeOpen ? (
              <>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  style={{ padding: "6px 10px" }}
                  onClick={() => setQuickThemeOpen(false)}
                >
                  <ArrowLeft size={14} />
                  Sections
                </button>
                <h3>Quick Theme</h3>
              </>
            ) : (
              <>
                <h3>Homepage Sections ({sections.length})</h3>
                <div className="admin-inline-actions">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title="Quick theme colors"
                    onClick={() => {
                      setQuickThemeOpen(true);
                      setShowAddPicker(false);
                    }}
                  >
                    <Palette size={14} />
                  </button>
                  <button
                    type="button"
                    className="admin-primary"
                    style={{ padding: "7px 10px", fontSize: 11.5 }}
                    onClick={() => setShowAddPicker((v) => !v)}
                  >
                    <Plus size={14} />
                    Add
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="customizer-sidebar-body">
            {/* VIEW 1: QUICK THEME */}
            {quickThemeOpen && !selectedSection && (
              <div className="inspector-group">
                <p style={{ margin: 0, fontSize: 12, color: "#6a5f5a" }}>
                  Adjust key theme colors live in the preview. Full typography &amp;
                  logo controls are in Theme Settings.
                </p>
                {[
                  ["primaryColor", "Primary Color"],
                  ["secondaryColor", "Accent / Gold Color"],
                  ["backgroundColor", "Page Background"],
                  ["textColor", "Text Color"],
                  ["buttonColor", "Button Color"]
                ].map(([field, label]) => (
                  <div className="color-field" key={field}>
                    <label>{label}</label>
                    <div className="color-input-wrap">
                      <input
                        type="color"
                        value={draft.theme?.[field] || "#7A1C24"}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            theme: { ...(prev.theme || {}), [field]: e.target.value }
                          }))
                        }
                      />
                      <input
                        type="text"
                        value={draft.theme?.[field] || ""}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            theme: { ...(prev.theme || {}), [field]: e.target.value }
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* VIEW 2: ADD SECTION PICKER OR SECTION STACK */}
            {!selectedSection && !quickThemeOpen && (
              <>
                {showAddPicker && (
                  <div
                    className="inspector-subcard"
                    style={{ marginBottom: 14 }}
                  >
                    <div className="inspector-subcard-head">
                      <b>Choose a Section to Add</b>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        style={{ padding: "4px 8px" }}
                        onClick={() => setShowAddPicker(false)}
                      >
                        Close
                      </button>
                    </div>
                    <div className="add-section-grid">
                      {SECTION_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.type}
                          type="button"
                          className="add-section-option"
                          onClick={() => addSection(tpl)}
                        >
                          <strong>+ {tpl.label}</strong>
                          <span>{tpl.description}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className={`section-stack-item ${
                      sec.visible === false ? "hidden-sec" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="section-stack-main"
                      onClick={() => setSelectedSectionId(sec.id)}
                    >
                      <strong>{sec.title || sec.type}</strong>
                      <small>
                        {sec.type.replace(/_/g, " ")} ·{" "}
                        {sec.visible === false ? "Hidden" : "Visible"}
                      </small>
                    </button>

                    <div className="admin-inline-actions">
                      <button
                        type="button"
                        className="admin-icon-btn"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        title="Move up"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        disabled={idx === sections.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        title="Move down"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() =>
                          updateSection(sec.id, {
                            visible: sec.visible === false
                          })
                        }
                        title={sec.visible === false ? "Show section" : "Hide section"}
                      >
                        {sec.visible === false ? (
                          <EyeOff size={13} />
                        ) : (
                          <Eye size={13} />
                        )}
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() => requestDeleteSection(sec)}
                        title="Delete section"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* VIEW 3: SECTION INSPECTOR */}
            {selectedSection && (
              <SectionInspector
                section={selectedSection}
                uploadingKey={uploadingKey}
                onChangeSection={(patch) =>
                  updateSection(selectedSection.id, patch)
                }
                onChangeSettings={(patch) =>
                  updateSectionSettings(selectedSection.id, patch)
                }
                onUploadImage={uploadSectionImage}
                onDelete={() => requestDeleteSection(selectedSection)}
              />
            )}
          </div>
        </aside>

        {/* RIGHT PANE: LIVE PREVIEW IFRAME */}
        <div className="customizer-preview-pane">
          <div className={`preview-device-frame ${viewport}`}>
            <iframe
              ref={iframeRef}
              title="Live Website Preview"
              src="/?preview=1"
            />
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        busy={saving}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
        onConfirm={handleConfirmedAction}
      />
    </div>
  );
}

function SectionInspector({
  section,
  uploadingKey,
  onChangeSection,
  onChangeSettings,
  onUploadImage,
  onDelete
}) {
  const s = section.settings || {};

  const renderImageControl = (label, value, key, onSet) => (
    <div className="inspector-subcard">
      <label>
        {label}
        <input
          value={value || ""}
          onChange={(e) => onSet(e.target.value)}
          placeholder="Image URL or upload"
        />
      </label>
      {value && (
        <img
          className="inspector-thumb"
          src={imageUrl(value)}
          alt={label}
        />
      )}
      <label className="upload-field" style={{ padding: "8px 10px", fontSize: 12 }}>
        <Upload size={14} />
        {uploadingKey === key ? "Uploading..." : "Upload Image"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={uploadingKey === key}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            onUploadImage(file, key, onSet);
          }}
        />
      </label>
    </div>
  );

  return (
    <div className="inspector-group">
      <label>
        Section Label
        <input
          value={section.title || ""}
          onChange={(e) => onChangeSection({ title: e.target.value })}
        />
      </label>

      <label className="check-label" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <input
          type="checkbox"
          checked={section.visible !== false}
          onChange={(e) => onChangeSection({ visible: e.target.checked })}
        />
        Show this section on website
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div className="color-field">
          <label>Background Color</label>
          <div className="color-input-wrap">
            <input
              type="color"
              value={section.backgroundColor || "#ffffff"}
              onChange={(e) =>
                onChangeSection({ backgroundColor: e.target.value })
              }
            />
            <input
              type="text"
              value={section.backgroundColor || ""}
              placeholder="Default"
              onChange={(e) =>
                onChangeSection({ backgroundColor: e.target.value })
              }
            />
          </div>
        </div>

        <div className="color-field">
          <label>Text Color</label>
          <div className="color-input-wrap">
            <input
              type="color"
              value={section.textColor || "#222222"}
              onChange={(e) => onChangeSection({ textColor: e.target.value })}
            />
            <input
              type="text"
              value={section.textColor || ""}
              placeholder="Default"
              onChange={(e) => onChangeSection({ textColor: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* ANNOUNCEMENT BAR */}
      {section.type === "announcement_bar" && (
        <>
          <label>
            Announcement Text
            <textarea
              rows={2}
              value={s.text || ""}
              onChange={(e) => onChangeSettings({ text: e.target.value })}
            />
          </label>
          <label>
            Click Link (optional)
            <input
              value={s.link || ""}
              onChange={(e) => onChangeSettings({ link: e.target.value })}
            />
          </label>
        </>
      )}

      {/* HEADER */}
      {section.type === "header" && (
        <>
          <label className="check-label" style={{ flexDirection: "row", gap: 8 }}>
            <input
              type="checkbox"
              checked={s.showSearch !== false}
              onChange={(e) => onChangeSettings({ showSearch: e.target.checked })}
            />
            Show search bar
          </label>
          <label className="check-label" style={{ flexDirection: "row", gap: 8 }}>
            <input
              type="checkbox"
              checked={s.showWishlist !== false}
              onChange={(e) =>
                onChangeSettings({ showWishlist: e.target.checked })
              }
            />
            Show wishlist icon
          </label>
          <label className="check-label" style={{ flexDirection: "row", gap: 8 }}>
            <input
              type="checkbox"
              checked={s.showBag !== false}
              onChange={(e) => onChangeSettings({ showBag: e.target.checked })}
            />
            Show shopping bag icon
          </label>
        </>
      )}

      {/* HERO BANNER */}
      {section.type === "hero_banner" && (
        <>
          <div className="inspector-subcard-head">
            <b>Slides ({(s.slides || []).length})</b>
            <button
              type="button"
              className="admin-btn-secondary"
              style={{ padding: "4px 8px" }}
              onClick={() =>
                onChangeSettings({
                  slides: [
                    ...(s.slides || []),
                    {
                      id: `slide-${Date.now()}`,
                      eyebrow: "New Slide",
                      title: "Handcrafted Heritage Dupattas",
                      highlightWord: "Heritage",
                      subtitle: "Discover timeless weaves crafted for celebrations.",
                      ctaText: "Shop Now",
                      ctaLink: "/products",
                      secondaryText: "Explore All",
                      secondaryLink: "/products",
                      image: "/images/red-embroidered-dupatta.jfif",
                      fallback: "/images/red-embroidered-dupatta.jfif"
                    }
                  ]
                })
              }
            >
              <Plus size={13} /> Add Slide
            </button>
          </div>

          {(s.slides || []).map((slide, i) => {
            const updateSlide = (patch) => {
              onChangeSettings({
                slides: s.slides.map((sl, idx) =>
                  idx === i ? { ...sl, ...patch } : sl
                )
              });
            };
            return (
              <div className="inspector-subcard" key={slide.id || i}>
                <div className="inspector-subcard-head">
                  <b>Slide {i + 1}</b>
                  {s.slides.length > 1 && (
                    <button
                      type="button"
                      className="admin-icon-btn danger"
                      onClick={() =>
                        onChangeSettings({
                          slides: s.slides.filter((_, idx) => idx !== i)
                        })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
                <label>
                  Eyebrow
                  <input
                    value={slide.eyebrow || ""}
                    onChange={(e) => updateSlide({ eyebrow: e.target.value })}
                  />
                </label>
                <label>
                  Heading
                  <input
                    value={slide.title || ""}
                    onChange={(e) => updateSlide({ title: e.target.value })}
                  />
                </label>
                <label>
                  Highlighted Word (gold accent)
                  <input
                    value={slide.highlightWord || ""}
                    onChange={(e) =>
                      updateSlide({ highlightWord: e.target.value })
                    }
                  />
                </label>
                <label>
                  Description
                  <textarea
                    rows={2}
                    value={slide.subtitle || ""}
                    onChange={(e) => updateSlide({ subtitle: e.target.value })}
                  />
                </label>
                <label>
                  Primary Button Text
                  <input
                    value={slide.ctaText || ""}
                    onChange={(e) => updateSlide({ ctaText: e.target.value })}
                  />
                </label>
                <label>
                  Primary Button Link
                  <input
                    value={slide.ctaLink || ""}
                    onChange={(e) => updateSlide({ ctaLink: e.target.value })}
                  />
                </label>
                {renderImageControl(
                  "Slide Image",
                  slide.image,
                  `hero-${i}`,
                  (url) => updateSlide({ image: url })
                )}
              </div>
            );
          })}
        </>
      )}

      {/* COMMON HEADING FIELDS */}
      {[
        "featured_categories",
        "featured_products",
        "new_arrivals",
        "color_palette",
        "about_us",
        "testimonials",
        "social_media",
        "newsletter",
        "store_locator"
      ].includes(section.type) && (
        <>
          <label>
            Eyebrow Label
            <input
              value={s.eyebrow || ""}
              onChange={(e) => onChangeSettings({ eyebrow: e.target.value })}
            />
          </label>
          <label>
            Section Heading
            <input
              value={s.heading || ""}
              onChange={(e) => onChangeSettings({ heading: e.target.value })}
            />
          </label>
          <label>
            Highlighted Word
            <input
              value={s.highlightWord || ""}
              onChange={(e) =>
                onChangeSettings({ highlightWord: e.target.value })
              }
            />
          </label>
        </>
      )}

      {/* FEATURED CATEGORIES */}
      {section.type === "featured_categories" && (
        <>
          <label className="check-label" style={{ flexDirection: "row", gap: 8 }}>
            <input
              type="checkbox"
              checked={s.useDatabaseCategories !== false}
              onChange={(e) =>
                onChangeSettings({ useDatabaseCategories: e.target.checked })
              }
            />
            Sync automatically from Admin Categories
          </label>
          <label>
            View All Link Text
            <input
              value={s.viewAllText || ""}
              onChange={(e) => onChangeSettings({ viewAllText: e.target.value })}
            />
          </label>
        </>
      )}

      {/* FEATURED PRODUCTS / NEW ARRIVALS */}
      {(section.type === "featured_products" ||
        section.type === "new_arrivals") && (
        <>
          <label>
            Max Products to Show
            <input
              type="number"
              min="2"
              max="12"
              value={s.limit || 4}
              onChange={(e) =>
                onChangeSettings({ limit: Number(e.target.value) || 4 })
              }
            />
          </label>
          {section.type === "new_arrivals" && (
            <label>
              Description
              <textarea
                rows={2}
                value={s.description || ""}
                onChange={(e) =>
                  onChangeSettings({ description: e.target.value })
                }
              />
            </label>
          )}
        </>
      )}

      {/* ABOUT US / NEWSLETTER / COLOR PALETTE */}
      {["about_us", "newsletter", "color_palette"].includes(section.type) && (
        <label>
          Description
          <textarea
            rows={3}
            value={s.description || ""}
            onChange={(e) => onChangeSettings({ description: e.target.value })}
          />
        </label>
      )}

      {section.type === "about_us" && (
        <>
          <label>
            Primary Button Text
            <input
              value={s.ctaText || ""}
              onChange={(e) => onChangeSettings({ ctaText: e.target.value })}
            />
          </label>
          <label>
            Primary Button Link
            <input
              value={s.ctaLink || ""}
              onChange={(e) => onChangeSettings({ ctaLink: e.target.value })}
            />
          </label>
          {renderImageControl("About Image", s.image, "about-sec", (url) =>
            onChangeSettings({ image: url })
          )}
        </>
      )}

      {section.type === "newsletter" && (
        <>
          <label>
            Input Placeholder
            <input
              value={s.placeholder || ""}
              onChange={(e) =>
                onChangeSettings({ placeholder: e.target.value })
              }
            />
          </label>
          <label>
            Button Text
            <input
              value={s.buttonText || ""}
              onChange={(e) => onChangeSettings({ buttonText: e.target.value })}
            />
          </label>
        </>
      )}

      {/* PROMOTIONAL BANNER */}
      {section.type === "promotional_banner" && (
        <>
          <div className="inspector-subcard-head">
            <b>Promo Cards ({(s.cards || []).length})</b>
            <button
              type="button"
              className="admin-btn-secondary"
              style={{ padding: "4px 8px" }}
              onClick={() =>
                onChangeSettings({
                  cards: [
                    ...(s.cards || []),
                    {
                      eyebrow: "LIMITED EDIT",
                      heading: "New Festive Banner",
                      description: "Describe this promotion.",
                      ctaText: "Shop Now",
                      ctaLink: "/products",
                      image: "/images/red-embroidered-dupatta.jfif",
                      theme: "dark"
                    }
                  ]
                })
              }
            >
              <Plus size={13} /> Add Card
            </button>
          </div>

          {(s.cards || []).map((card, i) => {
            const updateCard = (patch) =>
              onChangeSettings({
                cards: s.cards.map((c, idx) =>
                  idx === i ? { ...c, ...patch } : c
                )
              });
            return (
              <div className="inspector-subcard" key={i}>
                <div className="inspector-subcard-head">
                  <b>Banner {i + 1}</b>
                  <button
                    type="button"
                    className="admin-icon-btn danger"
                    onClick={() =>
                      onChangeSettings({
                        cards: s.cards.filter((_, idx) => idx !== i)
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <label>
                  Eyebrow
                  <input
                    value={card.eyebrow || ""}
                    onChange={(e) => updateCard({ eyebrow: e.target.value })}
                  />
                </label>
                <label>
                  Heading
                  <input
                    value={card.heading || ""}
                    onChange={(e) => updateCard({ heading: e.target.value })}
                  />
                </label>
                <label>
                  Description
                  <textarea
                    rows={2}
                    value={card.description || ""}
                    onChange={(e) => updateCard({ description: e.target.value })}
                  />
                </label>
                <label>
                  Button Text
                  <input
                    value={card.ctaText || ""}
                    onChange={(e) => updateCard({ ctaText: e.target.value })}
                  />
                </label>
                <label>
                  Button Link
                  <input
                    value={card.ctaLink || ""}
                    onChange={(e) => updateCard({ ctaLink: e.target.value })}
                  />
                </label>
                <label>
                  Card Style
                  <select
                    value={card.theme || "dark"}
                    onChange={(e) => updateCard({ theme: e.target.value })}
                  >
                    <option value="dark">Dark Maroon</option>
                    <option value="light">Warm Ivory</option>
                  </select>
                </label>
                {renderImageControl(
                  "Banner Image",
                  card.image,
                  `promo-${i}`,
                  (url) => updateCard({ image: url })
                )}
              </div>
            );
          })}
        </>
      )}

      {/* TESTIMONIALS */}
      {section.type === "testimonials" && (
        <>
          <div className="inspector-subcard-head">
            <b>Reviews ({(s.items || []).length})</b>
            <button
              type="button"
              className="admin-btn-secondary"
              style={{ padding: "4px 8px" }}
              onClick={() =>
                onChangeSettings({
                  items: [
                    ...(s.items || []),
                    {
                      quote: "Wonderful craftsmanship and quick delivery!",
                      author: "Customer Name",
                      city: "Surat, Gujarat",
                      rating: 5
                    }
                  ]
                })
              }
            >
              <Plus size={13} /> Add Review
            </button>
          </div>
          {(s.items || []).map((item, i) => {
            const updateItem = (patch) =>
              onChangeSettings({
                items: s.items.map((x, idx) =>
                  idx === i ? { ...x, ...patch } : x
                )
              });
            return (
              <div className="inspector-subcard" key={i}>
                <div className="inspector-subcard-head">
                  <b>Review {i + 1}</b>
                  <button
                    type="button"
                    className="admin-icon-btn danger"
                    onClick={() =>
                      onChangeSettings({
                        items: s.items.filter((_, idx) => idx !== i)
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <label>
                  Quote
                  <textarea
                    rows={2}
                    value={item.quote || ""}
                    onChange={(e) => updateItem({ quote: e.target.value })}
                  />
                </label>
                <label>
                  Author Name
                  <input
                    value={item.author || ""}
                    onChange={(e) => updateItem({ author: e.target.value })}
                  />
                </label>
                <label>
                  City
                  <input
                    value={item.city || ""}
                    onChange={(e) => updateItem({ city: e.target.value })}
                  />
                </label>
              </div>
            );
          })}
        </>
      )}

      {/* SOCIAL / LOOKBOOK */}
      {section.type === "social_media" && (
        <>
          <div className="inspector-subcard-head">
            <b>Lookbook Cards ({(s.items || []).length})</b>
            <button
              type="button"
              className="admin-btn-secondary"
              style={{ padding: "4px 8px" }}
              onClick={() =>
                onChangeSettings({
                  items: [
                    ...(s.items || []),
                    {
                      title: "New Styled Look",
                      tag: "Festive Edit",
                      image: "/images/magenta-embroidered-dupatta.jfif",
                      fallback: "/images/magenta-embroidered-dupatta.jfif",
                      link: "/products"
                    }
                  ]
                })
              }
            >
              <Plus size={13} /> Add Card
            </button>
          </div>
          {(s.items || []).map((item, i) => {
            const updateItem = (patch) =>
              onChangeSettings({
                items: s.items.map((x, idx) =>
                  idx === i ? { ...x, ...patch } : x
                )
              });
            return (
              <div className="inspector-subcard" key={i}>
                <div className="inspector-subcard-head">
                  <b>Card {i + 1}</b>
                  <button
                    type="button"
                    className="admin-icon-btn danger"
                    onClick={() =>
                      onChangeSettings({
                        items: s.items.filter((_, idx) => idx !== i)
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <label>
                  Title
                  <input
                    value={item.title || ""}
                    onChange={(e) => updateItem({ title: e.target.value })}
                  />
                </label>
                <label>
                  Tag
                  <input
                    value={item.tag || ""}
                    onChange={(e) => updateItem({ tag: e.target.value })}
                  />
                </label>
                <label>
                  Link
                  <input
                    value={item.link || ""}
                    onChange={(e) => updateItem({ link: e.target.value })}
                  />
                </label>
                {renderImageControl(
                  "Card Image",
                  item.image,
                  `social-${i}`,
                  (url) => updateItem({ image: url })
                )}
              </div>
            );
          })}
        </>
      )}

      {/* FOOTER */}
      {section.type === "footer" && (
        <>
          <label className="check-label" style={{ flexDirection: "row", gap: 8 }}>
            <input
              type="checkbox"
              checked={s.showConciergeBand !== false}
              onChange={(e) =>
                onChangeSettings({ showConciergeBand: e.target.checked })
              }
            />
            Show WhatsApp Concierge Banner
          </label>
          <label>
            Concierge Eyebrow
            <input
              value={s.conciergeEyebrow || ""}
              onChange={(e) =>
                onChangeSettings({ conciergeEyebrow: e.target.value })
              }
            />
          </label>
          <label>
            Concierge Heading
            <input
              value={s.conciergeHeading || ""}
              onChange={(e) =>
                onChangeSettings({ conciergeHeading: e.target.value })
              }
            />
          </label>
        </>
      )}

      <button
        type="button"
        className="table-action danger"
        style={{
          marginTop: 8,
          justifyContent: "center",
          border: "1px solid #fecaca",
          padding: "9px 12px",
          borderRadius: 6
        }}
        onClick={onDelete}
      >
        <Trash2 size={14} />
        Delete This Section
      </button>
    </div>
  );
}
