import axios from "axios";
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });
api.interceptors.request.use(config => {
  const token = localStorage.getItem("amardeep_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export default api;
export const imageUrl = value => value || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=85";
