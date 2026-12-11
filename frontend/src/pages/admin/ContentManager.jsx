import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Navigation,
  Plus,
  Save,
  Trash2,
  Upload
} from "lucide-react";
import api, { imageUrl, uploadImage } from "../../api";
import {
  FALLBACK_BUSINESS_INFO,
  FALLBACK_NAVIGATION,
  useSiteConfig
} from "../../context/SiteConfigContext";
import "./admin-modules.css";

const PAGE_LIST = [
  { slug: "about", label: "About Us Page (/about)" },
  { slug: "privacy-policy", label: "Privacy Policy (/privacy-policy)" },
  { slug: "terms-and-conditions", label: "Terms & Conditions (/terms-and-conditions)" },
  { slug: "shipping-policy", label: "Shipping Policy (/shipping-policy)" },
  { slug: "return-policy", label: "Return Policy (/return-policy)" }
];

export default function ContentManager() {
  const { refreshSiteConfig } = useSiteConfig();

  const [subTab, setSubTab] = useState("business");
  const [businessInfo, setBusinessInfo] = useState(FALLBACK_BUSINESS_INFO);
  const [navigation, setNavigation] = useState(FALLBACK_NAVIGATION);
  const [pages, setPages] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState("about");
  const [pageForm, setPageForm] = useState({
    title: "",
    eyebrow: "",
    subtitle: "",
    heroImage: "",
    content: "",
    sections: [],
    highlights: [],
    isPublished: true
  });

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/site/admin"), api.get("/pages")])
      .then(([siteRes, pagesRes]) => {
        if (!active) return;
        const draft = siteRes.data?.draft || {};
        if (draft.businessInfo) {
          setBusinessInfo({
            ...FALLBACK_BUSINESS_INFO,
            ...draft.businessInfo,
            socialLinks: {
              ...FALLBACK_BUSINESS_INFO.socialLinks,
              ...(draft.businessInfo.socialLinks || {})
            }
          });
        }
        if (draft.navigation) {
          setNavigation({
            ...FALLBACK_NAVIGATION,
            ...draft.navigation,
            announcementBar: {
              ...FALLBACK_NAVIGATION.announcementBar,
              ...(draft.navigation.announcementBar || {})
            }
          });
        }
        const loadedPages = pagesRes.data?.pages || [];
        setPages(loadedPages);
        const firstPage = loadedPages.find((p) => p.slug === "about") || loadedPages[0];
        if (firstPage) {
          setSelectedSlug(firstPage.slug);
          setPageForm({
            title: firstPage.title || "",
            eyebrow: firstPage.eyebrow || "",
            subtitle: firstPage.subtitle || "",
            heroImage: firstPage.heroImage || "",
            content: firstPage.content || "",
            sections: firstPage.sections || [],
            highlights: firstPage.highlights || [],
            isPublished: firstPage.isPublished !== false
          });
        }
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: "error",
            text: err.response?.data?.message || "Unable to load content settings."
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

  const selectPage = (slug) => {
    setSelectedSlug(slug);
    setFeedback({ type: "", text: "" });
    const found = pages.find((p) => p.slug === slug);
    if (found) {
      setPageForm({
        title: found.title || "",
        eyebrow: found.eyebrow || "",
        subtitle: found.subtitle || "",
        heroImage: found.heroImage || "",
        content: found.content || "",
        sections: found.sections || [],
        highlights: found.highlights || [],
        isPublished: found.isPublished !== false
      });
    } else {
      const meta = PAGE_LIST.find((p) => p.slug === slug);
      setPageForm({
        title: meta?.label || slug,
        eyebrow: "",
        subtitle: "",
        heroImage: "",
        content: "",
        sections: [],
        highlights: [],
        isPublished: true
      });
    }
  };

  const saveDraftSite = async () => {
    setBusy(true);
    setFeedback({ type: "", text: "" });
    try {
      await api.put("/site/draft", { businessInfo, navigation });
      setFeedback({
        type: "success",
        text: "Draft saved. Click Publish Changes to update the live storefront."
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to save draft."
      });
    } finally {
      setBusy(false);
    }
  };

  const publishSite = async () => {
    setBusy(true);
    setFeedback({ type: "", text: "" });
    try {
      await api.put("/site/draft", { businessInfo, navigation });
      await api.post("/site/publish");
      await refreshSiteConfig();
      setFeedback({
        type: "success",
        text: "Business details & navigation published to live website!"
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to publish changes."
      });
    } finally {
      setBusy(false);
    }
  };

  const savePage = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await api.put(`/pages/${selectedSlug}`, pageForm);
      const updated = res.data?.page;
      if (updated) {
        setPages((prev) => {
          const exists = prev.some((p) => p.slug === updated.slug);
          return exists
            ? prev.map((p) => (p.slug === updated.slug ? updated : p))
            : [...prev, updated];
        });
      }
      setFeedback({
        type: "success",
        text: `Saved "/${selectedSlug}" successfully.`
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Unable to save page."
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePageImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, "pages");
      setPageForm((prev) => ({ ...prev, heroImage: url }));
      setFeedback({ type: "success", text: "Page image uploaded." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || err.message || "Image upload failed."
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // Header nav helpers
  const updateHeaderLink = (idx, field, value) => {
    setNavigation((prev) => ({
      ...prev,
      headerLinks: prev.headerLinks.map((item, i) =>
        i === idx ? { ...item, [field]: value } : item
      )
    }));
  };

  const moveHeaderLink = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= navigation.headerLinks.length) return;
    const list = [...navigation.headerLinks];
    const [moved] = list.splice(idx, 1);
    list.splice(target, 0, moved);
    setNavigation((prev) => ({ ...prev, headerLinks: list }));
  };

  const addHeaderLink = () => {
    setNavigation((prev) => ({
      ...prev,
      headerLinks: [
        ...prev.headerLinks,
        {
          id: `nav-${Date.now()}`,
          label: "New Link",
          url: "/products",
          visible: true,
          type: "link"
        }
      ]
    }));
  };

  const removeHeaderLink = (idx) => {
    setNavigation((prev) => ({
      ...prev,
      headerLinks: prev.headerLinks.filter((_, i) => i !== idx)
    }));
  };

  // Footer column helpers
  const updateFooterColTitle = (colIdx, title) => {
    setNavigation((prev) => ({
      ...prev,
      footerColumns: prev.footerColumns.map((col, i) =>
        i === colIdx ? { ...col, title } : col
      )
    }));
  };

  const updateFooterLink = (colIdx, linkIdx, field, value) => {
    setNavigation((prev) => ({
      ...prev,
      footerColumns: prev.footerColumns.map((col, i) =>
        i === colIdx
          ? {
              ...col,
              links: col.links.map((l, j) =>
                j === linkIdx ? { ...l, [field]: value } : l
              )
            }
          : col
      )
    }));
  };

  const addFooterLink = (colIdx) => {
    setNavigation((prev) => ({
      ...prev,
      footerColumns: prev.footerColumns.map((col, i) =>
        i === colIdx
          ? {
              ...col,
              links: [
                ...col.links,
                {
                  id: `fl-${Date.now()}`,
                  label: "New Link",
                  url: "/products",
                  visible: true
                }
              ]
            }
          : col
      )
    }));
  };

  const removeFooterLink = (colIdx, linkIdx) => {
    setNavigation((prev) => ({
      ...prev,
      footerColumns: prev.footerColumns.map((col, i) =>
        i === colIdx
          ? {
              ...col,
              links: col.links.filter((_, j) => j !== linkIdx)
            }
          : col
      )
    }));
  };

  if (loading) {
    return (
      <section className="admin-panel">
        <p>Loading content manager...</p>
      </section>
    );
  }

  return (
    <div className="admin-module-stack">
      <section className="admin-panel">
        <div className="admin-subtabs">
          <button
            type="button"
            className={`admin-subtab ${subTab === "business" ? "active" : ""}`}
            onClick={() => setSubTab("business")}
          >
            <Globe size={15} />
            Store &amp; Contact Info
          </button>

          <button
            type="button"
            className={`admin-subtab ${subTab === "navigation" ? "active" : ""}`}
            onClick={() => setSubTab("navigation")}
          >
            <Navigation size={15} />
            Header &amp; Footer Navigation
          </button>

          <button
            type="button"
            className={`admin-subtab ${subTab === "pages" ? "active" : ""}`}
            onClick={() => setSubTab("pages")}
          >
            <FileText size={15} />
            About &amp; Policy Pages
          </button>
        </div>

        {feedback.text && (
          <div className={`admin-alert ${feedback.type}`} role="status">
            {feedback.text}
          </div>
        )}

        {/* TAB 1: BUSINESS & CONTACT INFO */}
        {subTab === "business" && (
          <div>
            <div className="panel-head">
              <h2>Business, Contact &amp; Social Details</h2>
              <div className="admin-inline-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={saveDraftSite}
                  disabled={busy}
                >
                  <Save size={15} />
                  Save Draft
                </button>
                <button
                  type="button"
                  className="admin-primary"
                  onClick={publishSite}
                  disabled={busy}
                >
                  <Check size={15} />
                  Publish Changes
                </button>
              </div>
            </div>

            <div className="admin-form-grid">
              <label>
                Store / Brand Name
                <input
                  value={businessInfo.brandName || ""}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, brandName: e.target.value })
                  }
                />
              </label>

              <label>
                Phone Number
                <input
                  value={businessInfo.phone || ""}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, phone: e.target.value })
                  }
                />
              </label>

              <label>
                WhatsApp Number (digits with country code)
                <input
                  value={businessInfo.whatsappNumber || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      whatsappNumber: e.target.value
                    })
                  }
                  placeholder="918696386967"
                />
              </label>

              <label>
                Support Email Address
                <input
                  type="email"
                  value={businessInfo.email || ""}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, email: e.target.value })
                  }
                />
              </label>

              <label className="wide">
                Store Address
                <input
                  value={businessInfo.address || ""}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, address: e.target.value })
                  }
                />
              </label>

              <label>
                Store Hours
                <input
                  value={businessInfo.storeHours || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      storeHours: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Free Shipping Threshold (₹)
                <input
                  type="number"
                  min="0"
                  value={businessInfo.freeShippingThreshold ?? 999}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      freeShippingThreshold: Number(e.target.value)
                    })
                  }
                />
              </label>

              <label className="wide">
                Footer About Summary
                <textarea
                  rows={2}
                  value={businessInfo.aboutSummary || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      aboutSummary: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Footer Tagline
                <input
                  value={businessInfo.tagline || ""}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, tagline: e.target.value })
                  }
                />
              </label>

              <label>
                Copyright Text
                <input
                  value={businessInfo.copyrightText || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      copyrightText: e.target.value
                    })
                  }
                />
              </label>

              <label className="wide">
                Google Maps Directions URL
                <input
                  value={businessInfo.mapDirectionsUrl || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      mapDirectionsUrl: e.target.value
                    })
                  }
                />
              </label>

              <label className="wide">
                Google Maps Embed Src URL
                <input
                  value={businessInfo.mapEmbedUrl || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      mapEmbedUrl: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Instagram URL
                <input
                  value={businessInfo.socialLinks?.instagram || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      socialLinks: {
                        ...businessInfo.socialLinks,
                        instagram: e.target.value
                      }
                    })
                  }
                />
              </label>

              <label>
                Facebook URL
                <input
                  value={businessInfo.socialLinks?.facebook || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      socialLinks: {
                        ...businessInfo.socialLinks,
                        facebook: e.target.value
                      }
                    })
                  }
                />
              </label>

              <label>
                YouTube URL
                <input
                  value={businessInfo.socialLinks?.youtube || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      socialLinks: {
                        ...businessInfo.socialLinks,
                        youtube: e.target.value
                      }
                    })
                  }
                />
              </label>

              <label>
                Pinterest URL
                <input
                  value={businessInfo.socialLinks?.pinterest || ""}
                  onChange={(e) =>
                    setBusinessInfo({
                      ...businessInfo,
                      socialLinks: {
                        ...businessInfo.socialLinks,
                        pinterest: e.target.value
                      }
                    })
                  }
                />
              </label>
            </div>
          </div>
        )}

        {/* TAB 2: NAVIGATION */}
        {subTab === "navigation" && (
          <div>
            <div className="panel-head">
              <h2>Header &amp; Footer Navigation</h2>
              <div className="admin-inline-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={saveDraftSite}
                  disabled={busy}
                >
                  <Save size={15} />
                  Save Draft
                </button>
                <button
                  type="button"
                  className="admin-primary"
                  onClick={publishSite}
                  disabled={busy}
                >
                  <Check size={15} />
                  Publish Changes
                </button>
              </div>
            </div>

            <div className="theme-section-card">
              <div className="cms-block-head">
                <h3>Header Navigation Menu</h3>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={addHeaderLink}
                >
                  <Plus size={14} />
                  Add Menu Link
                </button>
              </div>

              {(navigation.headerLinks || []).map((item, idx) => (
                <div className="nav-link-row" key={item.id || idx}>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) =>
                      updateHeaderLink(idx, "label", e.target.value)
                    }
                    placeholder="Menu Label"
                  />
                  <input
                    type="text"
                    value={item.url}
                    onChange={(e) =>
                      updateHeaderLink(idx, "url", e.target.value)
                    }
                    placeholder="/products"
                  />
                  <select
                    value={item.type || "link"}
                    onChange={(e) =>
                      updateHeaderLink(idx, "type", e.target.value)
                    }
                    style={{
                      height: 36,
                      border: "1px solid #e2d5c8",
                      borderRadius: 5,
                      padding: "0 8px",
                      fontSize: 12
                    }}
                  >
                    <option value="link">Direct Link</option>
                    <option value="mega_fabric">Mega: Categories</option>
                    <option value="mega_occasion">Mega: Occasions</option>
                    <option value="mega_color">Mega: Colours</option>
                  </select>
                  <div className="admin-inline-actions">
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => moveHeaderLink(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => moveHeaderLink(idx, 1)}
                      disabled={idx === navigation.headerLinks.length - 1}
                      title="Move down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() =>
                        updateHeaderLink(idx, "visible", item.visible === false)
                      }
                      title={item.visible === false ? "Show" : "Hide"}
                    >
                      {item.visible === false ? (
                        <EyeOff size={13} />
                      ) : (
                        <Eye size={13} />
                      )}
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn danger"
                      onClick={() => removeHeaderLink(idx)}
                      title="Delete link"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="theme-section-card">
              <h3>Footer Navigation Columns</h3>
              {(navigation.footerColumns || []).map((col, colIdx) => (
                <div className="cms-block-card" key={col.id || colIdx}>
                  <div className="cms-block-head">
                    <input
                      value={col.title}
                      onChange={(e) =>
                        updateFooterColTitle(colIdx, e.target.value)
                      }
                      style={{
                        fontWeight: 700,
                        padding: "6px 10px",
                        border: "1px solid #e2d5c8",
                        borderRadius: 5
                      }}
                    />
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => addFooterLink(colIdx)}
                    >
                      <Plus size={14} />
                      Add Link
                    </button>
                  </div>

                  {(col.links || []).map((link, linkIdx) => (
                    <div
                      className="nav-link-row"
                      key={link.id || linkIdx}
                      style={{ gridTemplateColumns: "1fr 1.3fr auto" }}
                    >
                      <input
                        type="text"
                        value={link.label}
                        onChange={(e) =>
                          updateFooterLink(colIdx, linkIdx, "label", e.target.value)
                        }
                        placeholder="Label"
                      />
                      <input
                        type="text"
                        value={link.url}
                        onChange={(e) =>
                          updateFooterLink(colIdx, linkIdx, "url", e.target.value)
                        }
                        placeholder="/privacy-policy"
                      />
                      <div className="admin-inline-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() =>
                            updateFooterLink(
                              colIdx,
                              linkIdx,
                              "visible",
                              link.visible === false
                            )
                          }
                        >
                          {link.visible === false ? (
                            <EyeOff size={13} />
                          ) : (
                            <Eye size={13} />
                          )}
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn danger"
                          onClick={() => removeFooterLink(colIdx, linkIdx)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ABOUT & POLICY PAGES */}
        {subTab === "pages" && (
          <form onSubmit={savePage}>
            <div className="panel-head">
              <h2>Manage Store Pages &amp; Policies</h2>
              <button
                type="submit"
                className="admin-primary"
                disabled={busy || uploading}
              >
                <Save size={15} />
                {busy ? "Saving..." : "Save Page"}
              </button>
            </div>

            <div className="admin-subtabs" style={{ marginBottom: 18 }}>
              {PAGE_LIST.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  className={`admin-subtab ${
                    selectedSlug === p.slug ? "active" : ""
                  }`}
                  onClick={() => selectPage(p.slug)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="admin-form-grid">
              <label>
                Eyebrow
                <input
                  value={pageForm.eyebrow}
                  onChange={(e) =>
                    setPageForm({ ...pageForm, eyebrow: e.target.value })
                  }
                />
              </label>

              <label>
                Page Title *
                <input
                  required
                  value={pageForm.title}
                  onChange={(e) =>
                    setPageForm({ ...pageForm, title: e.target.value })
                  }
                />
              </label>

              <label className="wide">
                Subtitle / Lead Summary
                <textarea
                  rows={2}
                  value={pageForm.subtitle}
                  onChange={(e) =>
                    setPageForm({ ...pageForm, subtitle: e.target.value })
                  }
                />
              </label>

              {selectedSlug === "about" && (
                <>
                  <label className="wide">
                    About Story Content (paragraphs separated by blank lines)
                    <textarea
                      rows={5}
                      value={pageForm.content}
                      onChange={(e) =>
                        setPageForm({ ...pageForm, content: e.target.value })
                      }
                    />
                  </label>

                  <label className="wide">
                    About Feature Image URL
                    <input
                      value={pageForm.heroImage}
                      onChange={(e) =>
                        setPageForm({ ...pageForm, heroImage: e.target.value })
                      }
                    />
                  </label>

                  <label className="upload-field">
                    <Upload size={16} />
                    {uploading ? "Uploading..." : "Upload About Image"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={uploading}
                      onChange={handlePageImageUpload}
                    />
                  </label>

                  {pageForm.heroImage && (
                    <div>
                      <img
                        className="admin-preview"
                        src={imageUrl(pageForm.heroImage)}
                        alt="About preview"
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            {selectedSlug === "about" && (
              <div className="theme-section-card" style={{ marginTop: 18 }}>
                <div className="cms-block-head">
                  <h3>Brand Pillars / Highlights</h3>
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() =>
                      setPageForm((prev) => ({
                        ...prev,
                        highlights: [
                          ...(prev.highlights || []),
                          { icon: "Award", title: "", description: "" }
                        ]
                      }))
                    }
                  >
                    <Plus size={14} />
                    Add Highlight
                  </button>
                </div>

                {(pageForm.highlights || []).map((h, idx) => (
                  <div className="cms-block-card" key={idx}>
                    <div className="cms-block-head">
                      <h4>Highlight {idx + 1}</h4>
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() =>
                          setPageForm((prev) => ({
                            ...prev,
                            highlights: prev.highlights.filter(
                              (_, i) => i !== idx
                            )
                          }))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="admin-form-grid">
                      <label>
                        Title
                        <input
                          value={h.title}
                          onChange={(e) =>
                            setPageForm((prev) => ({
                              ...prev,
                              highlights: prev.highlights.map((item, i) =>
                                i === idx
                                  ? { ...item, title: e.target.value }
                                  : item
                              )
                            }))
                          }
                        />
                      </label>
                      <label>
                        Icon
                        <select
                          value={h.icon || "Award"}
                          onChange={(e) =>
                            setPageForm((prev) => ({
                              ...prev,
                              highlights: prev.highlights.map((item, i) =>
                                i === idx
                                  ? { ...item, icon: e.target.value }
                                  : item
                              )
                            }))
                          }
                        >
                          <option value="Award">Award</option>
                          <option value="Sparkles">Sparkles</option>
                          <option value="MapPin">MapPin</option>
                        </select>
                      </label>
                      <label className="wide">
                        Description
                        <textarea
                          rows={2}
                          value={h.description}
                          onChange={(e) =>
                            setPageForm((prev) => ({
                              ...prev,
                              highlights: prev.highlights.map((item, i) =>
                                i === idx
                                  ? { ...item, description: e.target.value }
                                  : item
                              )
                            }))
                          }
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="theme-section-card" style={{ marginTop: 18 }}>
              <div className="cms-block-head">
                <h3>Page Sections</h3>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() =>
                    setPageForm((prev) => ({
                      ...prev,
                      sections: [
                        ...(prev.sections || []),
                        { heading: "", body: "" }
                      ]
                    }))
                  }
                >
                  <Plus size={14} />
                  Add Section Block
                </button>
              </div>

              {(pageForm.sections || []).map((sec, idx) => (
                <div className="cms-block-card" key={idx}>
                  <div className="cms-block-head">
                    <h4>Section {idx + 1}</h4>
                    <button
                      type="button"
                      className="admin-icon-btn danger"
                      onClick={() =>
                        setPageForm((prev) => ({
                          ...prev,
                          sections: prev.sections.filter((_, i) => i !== idx)
                        }))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="admin-form-grid">
                    <label className="wide">
                      Heading
                      <input
                        value={sec.heading}
                        onChange={(e) =>
                          setPageForm((prev) => ({
                            ...prev,
                            sections: prev.sections.map((item, i) =>
                              i === idx
                                ? { ...item, heading: e.target.value }
                                : item
                            )
                          }))
                        }
                      />
                    </label>
                    <label className="wide">
                      Content
                      <textarea
                        rows={3}
                        value={sec.body}
                        onChange={(e) =>
                          setPageForm((prev) => ({
                            ...prev,
                            sections: prev.sections.map((item, i) =>
                              i === idx
                                ? { ...item, body: e.target.value }
                                : item
                            )
                          }))
                        }
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
