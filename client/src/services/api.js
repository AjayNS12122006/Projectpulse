import axios from "axios";
import toast from "react-hot-toast";

const apiBaseUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : undefined);

const api = axios.create({
  baseURL: apiBaseUrl,
});

let lastNetworkToast = 0;

// Attach the JWT token to every request if the user is logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pp_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("pp_token");
      window.dispatchEvent(new Event("pp-auth-expired"));
      const path = window.location.pathname;
      const isPublic =
        path === "/" ||
        /^\/(login|register|forgot-password)(\/|$)/.test(path) ||
        path.startsWith("/reset-password/");
      if (!isPublic) window.location.replace("/login");
    } else if (!error.response && error.code !== "ERR_CANCELED") {
      error.networkToastShown = true;
      if (Date.now() - lastNetworkToast > 5000) {
        lastNetworkToast = Date.now();
        toast.error("Connection problem. Check your internet and try again.", {
          id: "pp-network-error",
        });
      }
    }
    return Promise.reject(error);
  }
);

export const reportApiError = (error, fallback) => {
  if (error?.networkToastShown) return;
  toast.error(error?.response?.data?.message || fallback);
};

export default api;