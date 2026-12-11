import axios from "axios";

const BACKEND_URL = "https://amardeep-dupatta-house.onrender.com";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    `${BACKEND_URL}/api`,
  timeout: 8000
});

// Automatically attach login token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("amardeep_token");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    // FormData upload ke liye Content-Type manually set mat karo.
    // Browser automatically multipart boundary set karega.
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

// Product image helper
export const imageUrl = (value) => {
  const fallback = "/images/red-embroidered-dupatta.jfif";

  if (!value) return fallback;

  // Keep local public assets local
  if (value.startsWith("/images/") || value.startsWith("/amardeep-logo")) {
    return value;
  }

  // Replace old localhost image URLs
  if (value.startsWith("http://localhost:5000")) {
    return value.replace(
      "http://localhost:5000",
      BACKEND_URL
    );
  }

  // Keep external image URLs
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Convert relative upload paths
  return `${BACKEND_URL}/${value.replace(/^\/+/, "")}`;
};
