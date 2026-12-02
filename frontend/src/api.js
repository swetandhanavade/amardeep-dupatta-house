
import axios from "axios";

const BACKEND_URL = "https://amardeep-dupatta-house.onrender.com";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    `${BACKEND_URL}/api`,
  headers: {
    "Content-Type": "application/json"
  }
});

// Automatically attach login token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("amardeep_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

// Product image helper
export const imageUrl = (value) => {
  const fallback =
    "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=85";

  if (!value) return fallback;

  // Replace old localhost image URLs
  if (value.startsWith("http://localhost:5000")) {
    return value.replace(
      "http://localhost:5000",
      BACKEND_URL
    );
  }

  // Keep other external image URLs
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Convert relative upload paths
  return `${BACKEND_URL}/${value.replace(/^\/+/, "")}`;
};
