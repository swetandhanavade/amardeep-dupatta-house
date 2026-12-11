import React, { useEffect, useState } from "react";
import { Check, RotateCcw, Save, Upload } from "lucide-react";
import api, { imageUrl, uploadImage } from "../../api";
import { FALLBACK_THEME, useSiteConfig } from "../../context/SiteConfigContext";
import "./admin-modules.css";

const FONT_OPTIONS = [
  "Plus Jakarta Sans",
  "Playfair Display",
  "Cormorant Garamond",
  "Lora",
  "Poppins",
  "Montserrat",
  "DM Sans",
  "Inter"
];

export default function ThemeSettings() {
  const { refreshSiteConfig } = useSiteConfig();

  const [theme, setTheme] = useState(FALLBACK_THEME);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    let active = true;
    api
      .get("/site/admin")
      .then((res) => {
        if (!active) return;
        if (res.data?.draft?.theme) {
          setTheme({ ...FALLBACK_THEME, ...res.data.draft.theme });
        }
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: "error",
            text: err.response?.data?.message || "Could not load theme settings."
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

  const updateField = (field, value) => {
    setTheme((prev) => ({ ...prev, [field]: value }));
  };

  const handleUploadAsset = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    setFeedback({ type: "", text: "" });
    try {
      const url = await uploadImage(file, "branding");
      updateField(field, url);
      setFeedback({ type: "success", text: "Branding image uploaded." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || err.message || "Upload failed."
      });
    } finally {
      setUploadingField("");
      e.target.value = "";
    }
  };

  const saveDraft = async () => {
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      await api.put("/site/draft", { theme });
      setFeedback({
        type: "success",
        text: "Theme draft saved. Preview it in Customize Website or click Publish to go live."
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Could not save theme draft."
      });
    } finally {
      setSaving(false);
    }
  };

  const publishTheme = async () => {
    setPublishing(true);
    setFeedback({ type: "", text: "" });
    try {
      await api.put("/site/draft", { theme });
      await api.post("/site/publish");
      await refreshSiteConfig();
      setFeedback({
        type: "success",
        text: "Theme published to live website!"
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to publish theme."
      });
    } finally {
      setPublishing(false);
    }
  };

  const resetToDefaults = () => {
    setTheme(FALLBACK_THEME);
    setFeedback({
      type: "success",
      text: "Theme reset to Amardeep default palette in editor. Save or Publish to apply."
    });
  };

  if (loading) {
    return (
      <section className="admin-panel">
        <p>Loading theme settings...</p>
      </section>
    );
  }

  return (
    <div className="admin-module-stack">
      <section className="admin-panel">
        <div className="panel-head">
          <div>
            <h2>Global Theme Settings</h2>
          </div>

          <div className="admin-inline-actions" style={{ flexWrap: "wrap" }}>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={resetToDefaults}
            >
              <RotateCcw size={15} />
              Reset Default
            </button>

            <button
              type="button"
              className="admin-btn-secondary"
              onClick={saveDraft}
              disabled={saving || publishing}
            >
              <Save size={15} />
              {saving ? "Saving..." : "Save Draft"}
            </button>

            <button
              type="button"
              className="admin-primary"
              onClick={publishTheme}
              disabled={saving || publishing}
            >
              <Check size={15} />
              {publishing ? "Publishing..." : "Publish Theme"}
            </button>
          </div>
        </div>

        {feedback.text && (
          <div className={`admin-alert ${feedback.type}`} role="status">
            {feedback.text}
          </div>
        )}

        {/* Live Style Preview Swatch Strip */}
        <div
          className="theme-preview-strip"
          style={{
            background: theme.backgroundColor,
            color: theme.textColor,
            fontFamily: `"${theme.bodyFont}", sans-serif`
          }}
        >
          <div>
            <small
              style={{
                color: theme.secondaryColor,
                fontWeight: 700,
                letterSpacing: "1.5px",
                textTransform: "uppercase"
              }}
            >
              Live Token Preview
            </small>
            <div
              style={{
                fontFamily: `"${theme.headingFont}", sans-serif`,
                fontSize: `${Math.round(22 * (Number(theme.headingScale || 100) / 100))}px`,
                fontWeight: 700,
                color: theme.primaryColor,
                marginTop: 4
              }}
            >
              Amardeep Dupatta House
            </div>
            <p
              style={{
                margin: "4px 0 0",
                fontSize: `${theme.bodyFontSize}px`,
                color: theme.mutedTextColor
              }}
            >
              Royal Bridal, Bandhani &amp; Handloom Collections
            </p>
          </div>

          <button
            type="button"
            style={{
              background: theme.buttonColor,
              color: theme.buttonTextColor,
              border: 0,
              borderRadius: `${theme.buttonRadius}px`,
              padding: "11px 20px",
              fontWeight: 600,
              fontSize: "13px",
              cursor: "default"
            }}
          >
            Sample Store Button
          </button>
        </div>

        {/* COLORS */}
        <div className="theme-section-card">
          <h3>Brand &amp; Storefront Colors</h3>
          <div className="theme-grid">
            {[
              ["primaryColor", "Primary Brand Color"],
              ["secondaryColor", "Secondary / Accent Color"],
              ["backgroundColor", "Page Background Color"],
              ["surfaceColor", "Card / Surface Color"],
              ["warmBackgroundColor", "Warm Band Background"],
              ["textColor", "Primary Text Color"],
              ["mutedTextColor", "Muted Text Color"],
              ["buttonColor", "Button Fill Color"],
              ["buttonTextColor", "Button Text Color"]
            ].map(([field, label]) => (
              <div className="color-field" key={field}>
                <label>{label}</label>
                <div className="color-input-wrap">
                  <input
                    type="color"
                    value={theme[field] || "#000000"}
                    onChange={(e) => updateField(field, e.target.value)}
                  />
                  <input
                    type="text"
                    value={theme[field] || ""}
                    onChange={(e) => updateField(field, e.target.value)}
                    placeholder="#7A1C24"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TYPOGRAPHY & SPACING */}
        <div className="theme-section-card">
          <h3>Typography, Button Radius &amp; Spacing</h3>
          <div className="admin-form-grid">
            <label>
              Heading Font
              <select
                value={theme.headingFont}
                onChange={(e) => updateField("headingFont", e.target.value)}
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Body Font
              <select
                value={theme.bodyFont}
                onChange={(e) => updateField("bodyFont", e.target.value)}
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Heading Scale ({theme.headingScale}%)
              <input
                type="range"
                min="85"
                max="125"
                step="5"
                value={theme.headingScale}
                onChange={(e) =>
                  updateField("headingScale", Number(e.target.value))
                }
              />
            </label>

            <label>
              Body Font Size ({theme.bodyFontSize}px)
              <input
                type="range"
                min="12"
                max="18"
                step="1"
                value={theme.bodyFontSize}
                onChange={(e) =>
                  updateField("bodyFontSize", Number(e.target.value))
                }
              />
            </label>

            <label>
              Button Corner Radius ({theme.buttonRadius}px)
              <input
                type="range"
                min="0"
                max="28"
                step="2"
                value={theme.buttonRadius}
                onChange={(e) =>
                  updateField("buttonRadius", Number(e.target.value))
                }
              />
            </label>

            <label>
              Section Vertical Spacing ({theme.sectionSpacing}px)
              <input
                type="range"
                min="36"
                max="108"
                step="4"
                value={theme.sectionSpacing}
                onChange={(e) =>
                  updateField("sectionSpacing", Number(e.target.value))
                }
              />
            </label>
          </div>
        </div>

        {/* LOGO & FAVICON */}
        <div className="theme-section-card">
          <h3>Website Logo &amp; Favicon</h3>
          <div className="branding-upload-grid">
            <div className="branding-asset-box">
              <b>Website Logo</b>
              <div className="branding-asset-preview">
                <img
                  src={imageUrl(theme.logoUrl)}
                  alt="Store Logo"
                />
              </div>
              <input
                value={theme.logoUrl || ""}
                onChange={(e) => updateField("logoUrl", e.target.value)}
                placeholder="/amardeep-logo.png or https://..."
              />
              <label className="upload-field">
                <Upload size={16} />
                {uploadingField === "logoUrl" ? "Uploading..." : "Upload Logo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  disabled={uploadingField === "logoUrl"}
                  onChange={(e) => handleUploadAsset(e, "logoUrl")}
                />
              </label>
            </div>

            <div className="branding-asset-box">
              <b>Browser Favicon</b>
              <div className="branding-asset-preview">
                <img
                  src={imageUrl(theme.faviconUrl)}
                  alt="Favicon"
                />
              </div>
              <input
                value={theme.faviconUrl || ""}
                onChange={(e) => updateField("faviconUrl", e.target.value)}
                placeholder="/favicon.svg or https://..."
              />
              <label className="upload-field">
                <Upload size={16} />
                {uploadingField === "faviconUrl"
                  ? "Uploading..."
                  : "Upload Favicon"}
                <input
                  type="file"
                  accept="image/png,image/svg+xml,image/x-icon,image/webp"
                  disabled={uploadingField === "faviconUrl"}
                  onChange={(e) => handleUploadAsset(e, "faviconUrl")}
                />
              </label>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
