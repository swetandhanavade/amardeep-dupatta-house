import React, { useEffect, useState } from "react";
import { RefreshCw, Trash2, Play, Save, Bot, AlertTriangle, CheckCircle2 } from "lucide-react";
import api from "../api";

export default function AdminChatbotPanel() {
  const [statusData, setStatusData] = useState(null);
  const [targetUrl, setTargetUrl] = useState("https://amardeep-dupatta-house.vercel.app");
  const [enabled, setEnabled] = useState(true);
  const [provider, setProvider] = useState("gemini");
<<<<<<< HEAD
  const [model, setModel] = useState("gemini-3.5-flash-lite");
=======
  const [model, setModel] = useState("gemini-flash-latest");
>>>>>>> 81a1e613afcff492c953f0b0a84bc699dd4b9629
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const loadStatus = async () => {
    try {
      setLoading(true);
      const res = await api.get("/website/status");
      const data = res.data || {};
      setStatusData(data);
      if (data.scan?.targetUrl && /^https?:\/\//i.test(data.scan.targetUrl)) {
        setTargetUrl(data.scan.targetUrl);
      }
      if (data.settings) {
        setEnabled(data.settings.enabled !== false);
        setProvider(data.settings.provider || "gemini");
<<<<<<< HEAD
        setModel(data.aiStatus?.model || data.settings.model || "gemini-3.5-flash-lite");
=======
        setModel(data.settings.model || "gemini-flash-latest");
>>>>>>> 81a1e613afcff492c953f0b0a84bc699dd4b9629
        setWelcomeMessage(data.settings.welcomeMessage || "");
      }
    } catch (err) {
      setFeedback(err.response?.data?.message || "Failed to load chatbot status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleAnalyze = async (isRescan = false) => {
    try {
      setScanning(true);
      setFeedback("");
      const endpoint = isRescan ? "/website/rescan" : "/website/analyze";
      const res = await api.post(endpoint, { targetUrl }, { timeout: 60000 });
      setFeedback(res.data?.message || "Website analysis completed.");
      await loadStatus();
    } catch (err) {
      setFeedback(err.response?.data?.message || "Website analysis failed.");
    } finally {
      setScanning(false);
    }
  };

  const handleDeleteKnowledge = async () => {
    if (!window.confirm("Delete all indexed website knowledge and scan history?")) {
      return;
    }
    try {
      setFeedback("");
      const res = await api.delete("/website/knowledge");
      setFeedback(res.data?.message || "Knowledge base deleted.");
      await loadStatus();
    } catch (err) {
      setFeedback(err.response?.data?.message || "Failed to delete knowledge base.");
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFeedback("");
      const res = await api.put("/website/settings", {
        enabled,
        provider,
        model,
        welcomeMessage
      });
      setFeedback(res.data?.message || "Settings saved.");
      await loadStatus();
    } catch (err) {
      setFeedback(err.response?.data?.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="notice">Loading AI Chatbot &amp; Knowledge Base...</p>;
  }

  const scan = statusData?.scan;
  const aiStatus = statusData?.aiStatus;
  const pages = scan?.pages || [];
  const failedPages = scan?.failedPages || [];

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {feedback && <div className="admin-message">{feedback}</div>}

      {/* AI Key Status Banner */}
      <div className="admin-panel" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {aiStatus?.configured ? (
            <CheckCircle2 size={22} style={{ color: "#1E6B42" }} />
          ) : (
            <AlertTriangle size={22} style={{ color: "#B45309" }} />
          )}
          <div>
            <strong style={{ display: "block", fontSize: 14 }}>
              AI Provider: {(aiStatus?.provider || "gemini").toUpperCase()} ({aiStatus?.model})
            </strong>
            <small style={{ color: "var(--muted)" }}>
              {aiStatus?.configured
                ? "API key configured on backend."
                : "API key missing: Set GEMINI_API_KEY or OPENAI_API_KEY in backend/.env."}
            </small>
          </div>
        </div>
        <button type="button" className="admin-primary" onClick={loadStatus}>
          <RefreshCw size={14} /> Refresh Status
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div>
          <Bot size={20} />
          <span>Scan Status</span>
          <b>{scan?.status || "idle"}</b>
        </div>
        <div>
          <CheckCircle2 size={20} />
          <span>Pages Scanned</span>
          <b>{scan?.totalPagesScanned || 0}</b>
        </div>
        <div>
          <Save size={20} />
          <span>Indexed Chunks</span>
          <b>{statusData?.totalChunksIndexed || 0}</b>
        </div>
      </div>

      {/* Scanner Controls */}
      <section className="admin-panel">
        <div className="panel-head">
          <h2>Website Analysis &amp; Knowledge Base</h2>
          <small style={{ color: "var(--muted)" }}>
            Last scan: {scan?.completedAt ? new Date(scan.completedAt).toLocaleString() : "Never"}
          </small>
        </div>

        <div className="admin-form-grid">
          <label className="wide">
            Public Website URL (optional — also indexes live store products &amp; policies)
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://amardeep-dupatta-house.vercel.app"
            />
          </label>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <button
            type="button"
            className="save-product"
            style={{ marginTop: 0, display: "inline-flex", alignItems: "center", gap: 8 }}
            onClick={() => handleAnalyze(false)}
            disabled={scanning}
          >
            <Play size={14} />
            {scanning ? "Scanning..." : "Start Website Analysis"}
          </button>

          <button
            type="button"
            className="save-product"
            style={{ marginTop: 0, background: "#4a3b37", display: "inline-flex", alignItems: "center", gap: 8 }}
            onClick={() => handleAnalyze(true)}
            disabled={scanning}
          >
            <RefreshCw size={14} />
            Re-scan Website
          </button>

          <button
            type="button"
            className="table-action danger"
            onClick={handleDeleteKnowledge}
            disabled={scanning}
            style={{ padding: "10px 16px", gap: 6 }}
          >
            <Trash2 size={14} />
            Delete Knowledge Base
          </button>
        </div>
      </section>

      {/* AI Configuration */}
      <section className="admin-panel">
        <div className="panel-head">
          <h2>Chatbot Settings</h2>
        </div>

        <form className="admin-form-grid" onSubmit={handleSaveSettings}>
          <label className="check-label wide">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
            />
            Enable Floating Website Chatbot
          </label>

          <label>
            AI Provider
            <select value={provider} onChange={(e) => setProvider(e.target.value)}>
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI</option>
            </select>
          </label>

          <label>
            AI Model
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
<<<<<<< HEAD
              placeholder="gemini-3.5-flash-lite"
=======
              placeholder="gemini-flash-latest"
>>>>>>> 81a1e613afcff492c953f0b0a84bc699dd4b9629
            />
          </label>

          <label className="wide">
            Welcome Message
            <textarea
              rows={2}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
            />
          </label>

          <div className="wide">
            <button type="submit" className="save-product" disabled={saving}>
              {saving ? "Saving..." : "Save Chatbot Settings"}
            </button>
          </div>
        </form>
      </section>

      {/* Indexed & Failed Pages */}
      {pages.length > 0 && (
        <section className="admin-panel">
          <div className="panel-head">
            <h2>Scanned Pages ({pages.length})</h2>
          </div>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Chunks</th>
                </tr>
              </thead>
              <tbody>
                {pages.slice(0, 30).map((p, idx) => (
                  <tr key={idx}>
                    <td>{p.url}</td>
                    <td>{p.title || "-"}</td>
                    <td>
                      <span className={`status-pill ${p.status === "indexed" ? "delivered" : p.status === "failed" ? "cancelled" : ""}`}>
                        {p.status}
                      </span>
                    </td>
                    <td>{p.chunkCount || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {failedPages.length > 0 && (
        <section className="admin-panel">
          <div className="panel-head">
            <h2>Failed Pages ({failedPages.length})</h2>
          </div>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Error</th>
                </tr>
              </thead>
              <tbody>
                {failedPages.map((f, idx) => (
                  <tr key={idx}>
                    <td>{f.url}</td>
                    <td>{f.error}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
