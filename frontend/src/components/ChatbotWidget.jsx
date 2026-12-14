import "./ChatbotWidget.css";
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageCircle,
  X,
  Minus,
  Send,
  Trash2,
  ExternalLink
} from "lucide-react";
import api from "../api";

const DEFAULT_WELCOME =
  "Namaste! Welcome to Amardeep Dupatta House. Ask me anything about our dupattas, fabrics, pricing, shipping, or store details.";

const DEFAULT_SUGGESTIONS = [
  "What bridal dupattas do you have?",
  "Do you offer free shipping and COD?",
  "Where is your Surat store located?",
  "What fabrics are available?"
];

export default function ChatbotWidget() {
  const [enabled, setEnabled] = useState(true);
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [welcomeMessage, setWelcomeMessage] = useState(DEFAULT_WELCOME);
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bodyRef = useRef(null);

  useEffect(() => {
    let active = true;
    api
      .get("/chat/config")
      .then((res) => {
        if (!active) return;
        const data = res.data || {};
        if (data.enabled === false) {
          setEnabled(false);
          return;
        }
        if (data.welcomeMessage) setWelcomeMessage(data.welcomeMessage);
        if (Array.isArray(data.suggestedQuestions) && data.suggestedQuestions.length > 0) {
          setSuggestions(data.suggestedQuestions);
        }
      })
      .catch(() => {
        // Keep default config if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "assistant", content: welcomeMessage, sources: [] }]);
    }
  }, [open, welcomeMessage, messages.length]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  if (!enabled) return null;

  const sendMessage = async (textOverride) => {
    const text = String(textOverride ?? input).trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textOverride) setInput("");
    setLoading(true);

    try {
      const history = messages
        .filter((m) => !m.isError)
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.post(
        "/chat/message",
        { message: text, history },
        { timeout: 45000 }
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data?.answer || "I could not generate a response.",
          sources: res.data?.sources || []
        }
      ]);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Unable to connect right now. Please try again in a moment.";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: msg, sources: [], isError: true }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const clearChat = () => {
    setMessages([{ role: "assistant", content: welcomeMessage, sources: [] }]);
  };

  return (
    <div className="adh-chat-root">
      {open && (
        <section
          className={`adh-chat-window ${minimized ? "minimized" : ""}`}
          aria-label="Amardeep Website Assistant"
        >
          <header className="adh-chat-header">
            <div className="adh-chat-title">
              <span className="adh-chat-dot" />
              <div>
                <strong>Amardeep Assistant</strong>
                <small>Ask about dupattas, prices &amp; store</small>
              </div>
            </div>
            <div className="adh-chat-actions">
              <button
                type="button"
                onClick={clearChat}
                title="Clear chat"
                aria-label="Clear chat"
              >
                <Trash2 size={15} />
              </button>
              <button
                type="button"
                onClick={() => setMinimized((v) => !v)}
                title={minimized ? "Expand" : "Minimize"}
                aria-label={minimized ? "Expand chat" : "Minimize chat"}
              >
                <Minus size={16} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close"
                aria-label="Close chat"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          {!minimized && (
            <>
              <div className="adh-chat-body" ref={bodyRef}>
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`adh-chat-msg ${m.role} ${m.isError ? "error" : ""}`}
                  >
                    <div className="adh-chat-bubble">{m.content}</div>
                    {Array.isArray(m.sources) && m.sources.length > 0 && (
                      <div className="adh-chat-sources">
                        {m.sources.map((src, sIdx) =>
                          src.url?.startsWith("/") ? (
                            <Link
                              key={sIdx}
                              to={src.url}
                              className="adh-source-chip"
                              onClick={() => setOpen(false)}
                            >
                              {src.title}
                            </Link>
                          ) : (
                            <a
                              key={sIdx}
                              href={src.url}
                              target="_blank"
                              rel="noreferrer"
                              className="adh-source-chip"
                            >
                              {src.title} <ExternalLink size={11} />
                            </a>
                          )
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {messages.length <= 1 && suggestions.length > 0 && (
                  <div className="adh-chat-suggestions">
                    {suggestions.map((q, i) => (
                      <button
                        key={i}
                        type="button"
                        className="adh-suggestion-btn"
                        onClick={() => sendMessage(q)}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {loading && (
                  <div className="adh-chat-msg assistant">
                    <div className="adh-chat-bubble adh-typing">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                )}
              </div>

              <form className="adh-chat-form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask in English, Hindi, or Gujarati..."
                  maxLength={1000}
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </section>
      )}

      <button
        type="button"
        className="adh-chat-fab"
        onClick={() => {
          setOpen((v) => !v);
          setMinimized(false);
        }}
        aria-label="Open website assistant"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </div>
  );
}
