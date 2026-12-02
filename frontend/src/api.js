
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "https://amardeep-dupatta-house.onrender.com/api",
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
  if (!value) {
    return "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=85";
  }

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  return `https://amardeep-dupatta-house.onrender.com/${value.replace(/^\/+/, "")}`;
};
