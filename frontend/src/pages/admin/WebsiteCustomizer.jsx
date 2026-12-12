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
import { COLOR_PALETTE } from "../../utils/productHelpers";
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

  const updateTheme = (patch) => {
    mutateDraft((prev) => ({
      ...prev,
      theme: { ...(prev.theme || {}), ...patch }
    }));
  };

  const updateBusinessInfo = (patch) => {
    mutateDraft((prev) => ({
      ...prev,
      businessInfo: { ...(prev.businessInfo || {}), ...patch }
    }));
  };

  const updateNavigation = (patch) => {
    mutateDraft((prev) => ({
      ...prev,
      navigation: { ...(prev.navigation || {}), ...patch }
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

  const requestResetDefaults = (publishNow) => {
    setConfirmState({
      open: true,
      action: publishNow ? "reset-and-publish-defaults" : "reset-defaults",
      sectionId: null,
      title: publishNow ? "Reset & Publish Defaults" : "Reset Draft to Defaults",
      message: publishNow
        ? "This will replace the current draft and live website theme, homepage sections, navigation, and business details with built-in defaults immediately. Products and Content Manager pages will not change."
        : "This will replace the current draft theme, homepage sections, navigation, and business details with built-in defaults. The live website stays unchanged until you publish. Products and Content Manager pages will not change.",
      confirmLabel: publishNow ? "Reset & Publish" : "Reset Draft"
    });
  };

  const handleConfirmedAction = async () => {
    if (
      confirmState.action === "reset-defaults" ||
      confirmState.action === "reset-and-publish-defaults"
    ) {
      const publishNow =
        confirmState.action === "reset-and-publish-defaults";
      setSaving(true);
      setPublishing(publishNow);
      setFeedback({ type: "", text: "" });
      try {
        const res = await api.post("/site/reset-defaults", { publishNow });
        if (!res.data?.draft) {
          throw new Error("Reset response did not include the restored draft.");
        }
        setDraft(res.data.draft);
        setLastPublishedAt(res.data?.lastPublishedAt || lastPublishedAt);
        setSelectedSectionId(null);
        setShowAddPicker(false);
        setQuickThemeOpen(false);
        setHasUnsavedChanges(false);
        if (publishNow) await refreshSiteConfig();
        setFeedback({
          type: "success",
          text: publishNow
            ? "Built-in defaults are now live."
            : "Draft restored to built-in defaults. Publish when you are ready to make them live."
        });
      } catch (err) {
        setFeedback({
          type: "error",
          text: err.response?.data?.message || err.message || "Unable to reset defaults."
        });
      } finally {
        setSaving(false);
        setPublishing(false);
        setConfirmState((prev) => ({ ...prev, open: false }));
      }
      return;
    }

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
            onClick={() => requestResetDefaults(false)}
            disabled={saving || publishing}
          >
            <RotateCcw size={14} />
            Reset to Defaults
          </button>

          <button
            type="button"
            className="admin-btn-secondary"
            onClick={() => requestResetDefaults(true)}
            disabled={saving || publishing}
          >
            <Check size={14} />
            Reset &amp; Publish
          </button>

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
            className="admin-primary customizer-publish-btn"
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
                draft={draft}
                uploadingKey={uploadingKey}
                onChangeSection={(patch) =>
                  updateSection(selectedSection.id, patch)
                }
                onChangeSettings={(patch) =>
                  updateSectionSettings(selectedSection.id, patch)
                }
                onChangeTheme={updateTheme}
                onChangeBusinessInfo={updateBusinessInfo}
                onChangeNavigation={updateNavigation}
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
        busy={saving || publishing}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
        onConfirm={handleConfirmedAction}
      />
    </div>
  );
}

function SectionInspector({
  section,
  draft,
  uploadingKey,
  onChangeSection,
  onChangeSettings,
  onChangeTheme,
  onChangeBusinessInfo,
  onChangeNavigation,
  onUploadImage,
  onDelete
}) {
  const s = section.settings || {};
  const theme = draft.theme || {};
  const businessInfo = draft.businessInfo || {};
  const navigation = draft.navigation || {};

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

  const renderEditableList = ({
    title,
    items = [],
    addLabel,
    createItem,
    fields,
    onChange,
    getItemLabel,
    renderExtra
  }) => (
    <div className="inspector-list-editor">
      <div className="inspector-subcard-head">
        <b>{title} ({items.length})</b>
        <button
          type="button"
          className="admin-btn-secondary"
          style={{ padding: "4px 8px" }}
          onClick={() => {
            const item = createItem();
            onChange([
              ...items,
              {
                ...item,
                id: item.id || `item-${Date.now()}-${items.length}`
              }
            ]);
          }}
        >
          <Plus size={13} /> {addLabel}
        </button>
      </div>

      {items.map((item, index) => {
        const updateItem = (patch) =>
          onChange(
            items.map((current, itemIndex) =>
              itemIndex === index ? { ...current, ...patch } : current
            )
          );
        const itemKey = item.id || item.name || item.title || index;

        return (
          <div className="inspector-subcard" key={itemKey}>
            <div className="inspector-subcard-head">
              <b>{getItemLabel ? getItemLabel(item, index) : `${title} ${index + 1}`}</b>
              <button
                type="button"
                className="admin-icon-btn danger"
                title={`Delete ${title.toLowerCase()} item`}
                aria-label={`Delete ${title.toLowerCase()} item ${index + 1}`}
                onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
              >
                <Trash2 size={13} />
              </button>
            </div>

            {fields.map((field) => {
              const value = item[field.name] ?? "";
              const setValue = (nextValue) => updateItem({ [field.name]: nextValue });

              if (field.type === "image") {
                return (
                  <React.Fragment key={field.name}>
                    {renderImageControl(
                      field.label,
                      value,
                      `${title}-${index}-${field.name}`,
                      setValue
                    )}
                  </React.Fragment>
                );
              }

              if (field.type === "checkbox") {
                return (
                  <label
                    className="check-label"
                    key={field.name}
                    style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(value)}
                      onChange={(event) => setValue(event.target.checked)}
                    />
                    {field.label}
                  </label>
                );
              }

              if (field.type === "color") {
                const colorValue = /^#[0-9a-f]{6}$/i.test(value)
                  ? value
                  : "#ffffff";
                return (
                  <div className="color-field" key={field.name}>
                    <label>{field.label}</label>
                    <div className="color-input-wrap">
                      <input
                        type="color"
                        value={colorValue}
                        onChange={(event) => setValue(event.target.value)}
                      />
                      <input
                        type="text"
                        value={value}
                        placeholder={field.placeholder || "#ffffff"}
                        onChange={(event) => setValue(event.target.value)}
                      />
                    </div>
                  </div>
                );
              }

              if (field.type === "select") {
                return (
                  <label key={field.name}>
                    {field.label}
                    <select
                      value={value || field.defaultValue || ""}
                      onChange={(event) => setValue(event.target.value)}
                    >
                      {(field.options || []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              }

              if (field.type === "textarea") {
                return (
                  <label key={field.name}>
                    {field.label}
                    <textarea
                      rows={field.rows || 2}
                      value={value}
                      placeholder={field.placeholder || ""}
                      onChange={(event) => setValue(event.target.value)}
                    />
                  </label>
                );
              }

              return (
                <label key={field.name}>
                  {field.label}
                  <input
                    type={field.type === "number" ? "number" : "text"}
                    min={field.min}
                    max={field.max}
                    value={field.format ? field.format(value) : value}
                    placeholder={field.placeholder || ""}
                    onChange={(event) =>
                      setValue(
                        field.parse
                          ? field.parse(event.target.value)
                          : field.type === "number"
                          ? Number(event.target.value)
                          : event.target.value
                      )
                    }
                  />
                </label>
              );
            })}
            {renderExtra?.(item, index, updateItem)}
          </div>
        );
      })}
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

      <div className="inspector-color-grid">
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
          <label>
            Brand Name / Logo Alt Text
            <input
              value={businessInfo.brandName || ""}
              onChange={(e) => onChangeBusinessInfo({ brandName: e.target.value })}
            />
          </label>
          {renderImageControl("Header Logo", theme.logoUrl, "header-logo", (url) =>
            onChangeTheme({ logoUrl: url })
          )}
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
          {renderEditableList({
            title: "Header Navigation Links",
            items: navigation.headerLinks || [],
            addLabel: "Add Link",
            createItem: () => ({
              label: "New Link",
              url: "/products",
              type: "link",
              visible: true
            }),
            getItemLabel: (item) => item.label || "Navigation Link",
            fields: [
              { name: "label", label: "Link Text" },
              { name: "url", label: "Link URL" },
              {
                name: "type",
                label: "Link Behavior",
                type: "select",
                options: [
                  { value: "link", label: "Normal Link" },
                  { value: "mega_fabric", label: "Fabric Menu" },
                  { value: "mega_occasion", label: "Occasion Menu" },
                  { value: "mega_color", label: "Color Menu" }
                ]
              },
              { name: "visible", label: "Show Link", type: "checkbox" }
            ],
            onChange: (headerLinks) => onChangeNavigation({ headerLinks })
          })}
        </>
      )}

      {/* HERO BANNER */}
      {section.type === "hero_banner" && (
        <>
          <label className="check-label" style={{ flexDirection: "row", gap: 8 }}>
            <input
              type="checkbox"
              checked={s.autoPlay !== false}
              onChange={(e) => onChangeSettings({ autoPlay: e.target.checked })}
            />
            Automatically rotate slides
          </label>
          <label>
            Slide Interval (milliseconds)
            <input
              type="number"
              min="1500"
              max="30000"
              value={s.intervalMs || 6500}
              onChange={(e) =>
                onChangeSettings({ intervalMs: Number(e.target.value) || 6500 })
              }
            />
          </label>
          {renderEditableList({
            title: "Hero Slides",
            items: s.slides || [],
            addLabel: "Add Slide",
            createItem: () => ({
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
            }),
            getItemLabel: (_, index) => `Slide ${index + 1}`,
            fields: [
              { name: "eyebrow", label: "Eyebrow" },
              { name: "title", label: "Heading" },
              { name: "highlightWord", label: "Highlighted Word" },
              { name: "subtitle", label: "Description", type: "textarea" },
              { name: "ctaText", label: "Primary Button Text" },
              { name: "ctaLink", label: "Primary Button Link" },
              { name: "secondaryText", label: "Secondary Button Text" },
              { name: "secondaryLink", label: "Secondary Button Link" },
              { name: "image", label: "Slide Image", type: "image" },
              { name: "fallback", label: "Fallback Image URL" }
            ],
            onChange: (slides) => onChangeSettings({ slides })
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
          <label>
            View All Link URL
            <input
              value={s.viewAllLink || ""}
              onChange={(e) => onChangeSettings({ viewAllLink: e.target.value })}
            />
          </label>
          {s.useDatabaseCategories !== false && (
            <p className="customizer-help">
              Category names and images currently come from Admin Categories. Turn off automatic sync to edit cards here.
            </p>
          )}
          {s.useDatabaseCategories === false && renderEditableList({
            title: "Category Cards",
            items: s.items || [],
            addLabel: "Add Category",
            createItem: () => ({
              name: "New Category",
              tagline: "Explore this edit",
              query: "/products",
              image: "/images/red-embroidered-dupatta.jfif",
              fallback: "/images/red-embroidered-dupatta.jfif"
            }),
            getItemLabel: (item, index) => item.name || `Category ${index + 1}`,
            fields: [
              { name: "name", label: "Category Name" },
              { name: "tagline", label: "Tagline" },
              { name: "query", label: "Link URL" },
              { name: "image", label: "Category Image", type: "image" },
              { name: "fallback", label: "Fallback Image URL" }
            ],
            onChange: (items) => onChangeSettings({ items })
          })}
        </>
      )}

      {/* FEATURED PRODUCTS */}
      {section.type === "featured_products" && (
        <>
          <p className="customizer-help">
            Product names, prices, and images are managed in Admin Products. This section controls the homepage heading, tabs, and item count.
          </p>
          <label>
            Max Products to Show
            <input
              type="number"
              min="1"
              max="12"
              value={s.limit || 4}
              onChange={(e) =>
                onChangeSettings({ limit: Number(e.target.value) || 4 })
              }
            />
          </label>
          <label className="check-label" style={{ flexDirection: "row", gap: 8 }}>
            <input
              type="checkbox"
              checked={s.showTabs !== false}
              onChange={(e) => onChangeSettings({ showTabs: e.target.checked })}
            />
            Show product tabs
          </label>
          <label>
            Default Product Tab
            <select
              value={s.defaultTab || "bestsellers"}
              onChange={(e) => onChangeSettings({ defaultTab: e.target.value })}
            >
              <option value="bestsellers">Best Sellers</option>
              <option value="new">New Arrivals</option>
              <option value="bridal">Bridal Edit</option>
            </select>
          </label>
          <label>
            Best Sellers Tab Text
            <input
              value={s.tabLabels?.bestsellers || "Best Sellers"}
              onChange={(e) =>
                onChangeSettings({
                  tabLabels: { ...(s.tabLabels || {}), bestsellers: e.target.value }
                })
              }
            />
          </label>
          <label>
            New Arrivals Tab Text
            <input
              value={s.tabLabels?.new || "New Arrivals"}
              onChange={(e) =>
                onChangeSettings({
                  tabLabels: { ...(s.tabLabels || {}), new: e.target.value }
                })
              }
            />
          </label>
          <label>
            Bridal Tab Text
            <input
              value={s.tabLabels?.bridal || "Bridal Edit"}
              onChange={(e) =>
                onChangeSettings({
                  tabLabels: { ...(s.tabLabels || {}), bridal: e.target.value }
                })
              }
            />
          </label>
        </>
      )}

      {/* NEW ARRIVALS */}
      {section.type === "new_arrivals" && (
        <>
          <p className="customizer-help">
            Product names, prices, and images are managed in Admin Products. This section controls the homepage heading and item count.
          </p>
          <label>
            Description
            <textarea
              rows={2}
              value={s.description || ""}
              onChange={(e) => onChangeSettings({ description: e.target.value })}
            />
          </label>
          <label>
            Button Text
            <input
              value={s.ctaText || ""}
              onChange={(e) => onChangeSettings({ ctaText: e.target.value })}
            />
          </label>
          <label>
            Button Link
            <input
              value={s.ctaLink || ""}
              onChange={(e) => onChangeSettings({ ctaLink: e.target.value })}
            />
          </label>
          <label>
            Max Products to Show
            <input
              type="number"
              min="1"
              max="12"
              value={s.limit || 4}
              onChange={(e) =>
                onChangeSettings({ limit: Number(e.target.value) || 4 })
              }
            />
          </label>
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
          <label>
            Secondary Button Text
            <input
              value={s.secondaryText || ""}
              onChange={(e) =>
                onChangeSettings({ secondaryText: e.target.value })
              }
            />
          </label>
          <label>
            Secondary Button Link
            <input
              value={s.secondaryLink || ""}
              onChange={(e) =>
                onChangeSettings({ secondaryLink: e.target.value })
              }
            />
          </label>
          {renderImageControl("About Image", s.image, "about-sec", (url) =>
            onChangeSettings({ image: url })
          )}
        </>
      )}

      {section.type === "color_palette" && renderEditableList({
        title: "Color Swatches",
        items: Array.isArray(s.colors) ? s.colors : COLOR_PALETTE,
        addLabel: "Add Color",
        createItem: () => ({
          name: "New Color",
          hex: "#7A1C24",
          aliases: []
        }),
        getItemLabel: (item, index) => item.name || `Color ${index + 1}`,
        fields: [
          { name: "name", label: "Color Name" },
          { name: "hex", label: "Swatch Color", type: "color" },
          { name: "border", label: "Optional Border Color", type: "color" },
          {
            name: "aliases",
            label: "Product Color Matches (comma-separated)",
            placeholder: "e.g. red, crimson, sindoori",
            format: (aliases) =>
              Array.isArray(aliases) ? aliases.join(", ") : aliases,
            parse: (aliases) =>
              aliases
                .split(",")
                .map((alias) => alias.trim())
                .filter(Boolean)
          }
        ],
        onChange: (colors) =>
          onChangeSettings({
            colors: colors.map((color) => ({
              ...color,
              aliases: Array.isArray(color.aliases)
                ? color.aliases
                : String(color.aliases || "")
                    .split(",")
                    .map((alias) => alias.trim())
                    .filter(Boolean)
            }))
          })
      })}

      {section.type === "color_palette" && (
        <p className="customizer-help">
          Add product color words in the match field so the swatch filters the right products.
        </p>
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

      {section.type === "store_locator" && (
        <>
          <label>
            Primary Button Text
            <input
              value={s.ctaText || ""}
              onChange={(e) => onChangeSettings({ ctaText: e.target.value })}
            />
          </label>
          <label>
            Secondary Button Text
            <input
              value={s.secondaryText || ""}
              onChange={(e) => onChangeSettings({ secondaryText: e.target.value })}
            />
          </label>
          <label>
            Secondary Button Link
            <input
              value={s.secondaryLink || "/contact"}
              onChange={(e) => onChangeSettings({ secondaryLink: e.target.value })}
            />
          </label>
          <label>
            Store Address
            <textarea
              rows={2}
              value={businessInfo.address || ""}
              onChange={(e) => onChangeBusinessInfo({ address: e.target.value })}
            />
          </label>
          <label>
            Phone
            <input
              value={businessInfo.phone || ""}
              onChange={(e) => onChangeBusinessInfo({ phone: e.target.value })}
            />
          </label>
          <label>
            WhatsApp Number
            <input
              value={businessInfo.whatsappNumber || ""}
              onChange={(e) =>
                onChangeBusinessInfo({ whatsappNumber: e.target.value })
              }
            />
          </label>
          <label>
            Map Embed URL
            <input
              value={businessInfo.mapEmbedUrl || ""}
              onChange={(e) =>
                onChangeBusinessInfo({ mapEmbedUrl: e.target.value })
              }
            />
          </label>
          <label>
            Directions URL
            <input
              value={businessInfo.mapDirectionsUrl || ""}
              onChange={(e) =>
                onChangeBusinessInfo({ mapDirectionsUrl: e.target.value })
              }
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

      {section.type === "trust_strip" && renderEditableList({
        title: "Trust Items",
        items: s.items || [],
        addLabel: "Add Trust Item",
        createItem: () => ({
          icon: "Award",
          title: "New Store Promise",
          description: "Add a short explanation."
        }),
        getItemLabel: (item, index) => item.title || `Trust Item ${index + 1}`,
        fields: [
          {
            name: "icon",
            label: "Icon",
            type: "select",
            options: [
              { value: "Award", label: "Award" },
              { value: "Truck", label: "Delivery Truck" },
              { value: "RotateCcw", label: "Easy Returns" },
              { value: "ShieldCheck", label: "Shield" }
            ]
          },
          { name: "title", label: "Title" },
          { name: "description", label: "Description", type: "textarea" }
        ],
        onChange: (items) => onChangeSettings({ items })
      })}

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
                <label>
                  Rating (1–5)
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={item.rating || 5}
                    onChange={(e) =>
                      updateItem({
                        rating: Math.max(1, Math.min(5, Number(e.target.value) || 5))
                      })
                    }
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
          <label>
            Section Button Text
            <input
              value={s.ctaText || ""}
              onChange={(e) => onChangeSettings({ ctaText: e.target.value })}
            />
          </label>
          <label>
            Section Button Link
            <input
              value={s.ctaLink || ""}
              onChange={(e) => onChangeSettings({ ctaLink: e.target.value })}
            />
          </label>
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
                <label>
                  Fallback Image URL
                  <input
                    value={item.fallback || ""}
                    onChange={(e) => updateItem({ fallback: e.target.value })}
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
          <label>
            Highlighted Heading Text
            <input
              value={s.conciergeHighlight || ""}
              onChange={(e) =>
                onChangeSettings({ conciergeHighlight: e.target.value })
              }
            />
          </label>
          <label>
            Concierge Button Text
            <input
              value={s.conciergeButtonText || ""}
              onChange={(e) =>
                onChangeSettings({ conciergeButtonText: e.target.value })
              }
            />
          </label>
          <label>
            Brand Name
            <input
              value={businessInfo.brandName || ""}
              onChange={(e) => onChangeBusinessInfo({ brandName: e.target.value })}
            />
          </label>
          {renderImageControl("Footer Logo", theme.logoUrl, "footer-logo", (url) =>
            onChangeTheme({ logoUrl: url })
          )}
          <label>
            Footer About Text
            <textarea
              rows={3}
              value={businessInfo.aboutSummary || ""}
              onChange={(e) =>
                onChangeBusinessInfo({ aboutSummary: e.target.value })
              }
            />
          </label>
          <label>
            Brand Tagline
            <input
              value={businessInfo.tagline || ""}
              onChange={(e) => onChangeBusinessInfo({ tagline: e.target.value })}
            />
          </label>
          <label>
            Store Address
            <textarea
              rows={2}
              value={businessInfo.address || ""}
              onChange={(e) => onChangeBusinessInfo({ address: e.target.value })}
            />
          </label>
          <label>
            Phone
            <input
              value={businessInfo.phone || ""}
              onChange={(e) => onChangeBusinessInfo({ phone: e.target.value })}
            />
          </label>
          <label>
            WhatsApp Number
            <input
              value={businessInfo.whatsappNumber || ""}
              onChange={(e) =>
                onChangeBusinessInfo({ whatsappNumber: e.target.value })
              }
            />
          </label>
          <label>
            Email
            <input
              value={businessInfo.email || ""}
              onChange={(e) => onChangeBusinessInfo({ email: e.target.value })}
            />
          </label>
          <label>
            Free Shipping Threshold
            <input
              type="number"
              min="0"
              value={businessInfo.freeShippingThreshold ?? 999}
              onChange={(e) =>
                onChangeBusinessInfo({
                  freeShippingThreshold: Number(e.target.value) || 0
                })
              }
            />
          </label>
          <label>
            Copyright Text
            <input
              value={businessInfo.copyrightText || ""}
              onChange={(e) =>
                onChangeBusinessInfo({ copyrightText: e.target.value })
              }
            />
          </label>
          <label>
            Directions URL
            <input
              value={businessInfo.mapDirectionsUrl || ""}
              onChange={(e) =>
                onChangeBusinessInfo({ mapDirectionsUrl: e.target.value })
              }
            />
          </label>
          {["instagram", "facebook", "youtube", "pinterest"].map((network) => (
            <label key={network}>
              {network[0].toUpperCase() + network.slice(1)} URL
              <input
                value={businessInfo.socialLinks?.[network] || ""}
                onChange={(e) =>
                  onChangeBusinessInfo({
                    socialLinks: {
                      ...(businessInfo.socialLinks || {}),
                      [network]: e.target.value
                    }
                  })
                }
              />
            </label>
          ))}
          {renderEditableList({
            title: "Footer Trust Badges",
            items: Array.isArray(s.trustPills)
              ? s.trustPills
              : [
                  { id: "cod", text: "COD Available" },
                  {
                    id: "shipping",
                    text: `Free Shipping ₹${businessInfo.freeShippingThreshold ?? 999}+`
                  },
                  { id: "craft", text: "Authentic Craft" }
                ],
            addLabel: "Add Badge",
            createItem: () => ({ text: "New Store Promise" }),
            getItemLabel: (item, index) => item.text || `Badge ${index + 1}`,
            fields: [{ name: "text", label: "Badge Text" }],
            onChange: (trustPills) => onChangeSettings({ trustPills })
          })}
          {renderEditableList({
            title: "Footer Columns",
            items: navigation.footerColumns || [],
            addLabel: "Add Column",
            createItem: () => ({ title: "New Column", links: [] }),
            getItemLabel: (item, index) => item.title || `Column ${index + 1}`,
            fields: [{ name: "title", label: "Column Heading" }],
            onChange: (footerColumns) =>
              onChangeNavigation({ footerColumns }),
            renderExtra: (column, index, updateColumn) => renderEditableList({
              title: `Column ${index + 1} Links`,
              items: column.links || [],
              addLabel: "Add Link",
              createItem: () => ({
                label: "New Link",
                url: "/",
                visible: true
              }),
              getItemLabel: (link) => link.label || "Footer Link",
              fields: [
                { name: "label", label: "Link Text" },
                { name: "url", label: "Link URL" },
                { name: "visible", label: "Show Link", type: "checkbox" }
              ],
              onChange: (links) => updateColumn({ links })
            })
          })}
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
