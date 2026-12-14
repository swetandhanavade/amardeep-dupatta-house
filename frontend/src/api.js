import axios from "axios";

const BACKEND_URL = "https://amardeep-dupatta-house.onrender.com";
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5000/api"
    : `${BACKEND_URL}/api`);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000
});

// Automatically attach login token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("amardeep_token");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired/invalid tokens cleanly on protected admin/account calls
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = String(error.config?.url || "");
      const isAuthEndpoint =
        url.includes("/auth/login") ||
        url.includes("/auth/register") ||
        url.includes("/auth/change-password");

      if (!isAuthEndpoint) {
        localStorage.removeItem("amardeep_token");
        localStorage.removeItem("amardeep_user");

        if (
          typeof window !== "undefined" &&
          window.location.pathname.startsWith("/admin") &&
          window.location.pathname !== "/admin/login"
        ) {
          window.location.replace("/admin/login");
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

export const uploadImage = async (file, folder = "products") => {
  const data = new FormData();
  data.append("image", file);
  const response = await api.post(`/upload?folder=${encodeURIComponent(folder)}`, data);
  if (!response.data?.url) {
    throw new Error("Server did not return an image URL.");
  }
  return response.data.url;
};

// Product image helper
export const imageUrl = (value) => {
  const fallback = "/images/red-embroidered-dupatta.jfif";

  if (!value) return fallback;

  // Keep local public assets local
  if (
    value.startsWith("/images/") ||
    value.startsWith("/amardeep-logo") ||
    value.startsWith("/favicon")
  ) {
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
