import "./ToastContainer.css";
import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.variant}`}>
          {toast.variant === "error" ? (
            <AlertCircle size={18} />
          ) : toast.variant === "info" ? (
            <Info size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
