import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? "/api" : "https://easykart-slu7.onrender.com/api"),
  timeout: 60000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("easykart-token");
  if (token && !config.url.startsWith("/auth/")) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(undefined, (error) => {
  const token = localStorage.getItem("easykart-token");
  if (error.response?.status === 401 && token &&
      error.config.headers.Authorization === `Bearer ${token}`) {
    localStorage.removeItem("easykart-token");
    localStorage.removeItem("easykart-user");
    window.location.replace("/login");
  }
  return Promise.reject(error);
});

export default API;
