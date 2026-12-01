
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Eye, EyeOff, LockKeyhole, Mail, ShieldCheck
} from "lucide-react";

import api from "../api";
import { useStore } from "../context/StoreContext";
import "./AdminLogin.css";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password
      });

      if (response.data.user?.role !== "admin") {
        setError("Access denied. Admin account required.");
        return;
      }

      login(response.data);
      navigate("/admin", { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">

      <div className="admin-login-left">
        <div className="login-brand">
          <span>AMARDEEP</span>
          <small>DUPATTA HOUSE</small>
        </div>

        <div className="login-welcome">
          <span className="login-overline">
            ADMINISTRATION PORTAL
          </span>

          <h1>Welcome to<br />Admin Studio.</h1>

          <p>
            Manage your collections, products, orders
            and customers from one secure workspace.
          </p>

          <div className="login-security">
            <ShieldCheck size={20} />
            <span>Secure administrator access</span>
          </div>
        </div>

        <div className="login-copyright">
          © 2026 Amardeep Dupatta House
        </div>
      </div>

      <div className="admin-login-right">
        <div className="admin-login-card">

          <div className="login-icon">
            <LockKeyhole size={27} />
          </div>

          <span className="login-overline">
            ADMIN ACCESS
          </span>

          <h2>Sign in</h2>

          <p className="login-subtitle">
            Enter your administrator credentials.
          </p>

          <form onSubmit={handleLogin}>

            <label>Admin Email Address</label>

            <div className="login-input">
              <Mail size={19} />
              <input
                type="email"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>

            <div className="login-input">
              <LockKeyhole size={19} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />
                }
              </button>
            </div>

            <div className="login-options">
              <label className="remember-label">
                <input type="checkbox" />
                Remember me
              </label>

              <Link to="/admin/forgot-password">
                Forgot password?
              </Link>
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              className="admin-login-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "SIGN IN TO ADMIN"}
            </button>

          </form>

          <div className="login-bottom">
            <ShieldCheck size={16} />
            Protected Admin Dashboard
          </div>

          <Link to="/" className="back-to-store">
            ← Back to Amardeep Store
          </Link>

        </div>
      </div>

    </div>
  );
}
