import axios from "axios";
import { notifyActivity } from "./activityTracker";

export const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const firmId = localStorage.getItem("override_firmId");
    if (firmId) {
      config.headers = config.headers || {};
      config.headers["x-firm-id"] = firmId;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => {
    notifyActivity();
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/api/auth/refresh")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await api.post("/api/auth/refresh");

        if (response.data?.success) {
          processQueue(null, response.data.accessToken);
          isRefreshing = false;
          return api(originalRequest);
        } else {
          throw new Error("Refresh failed");
        }
      } catch (refreshError: unknown) {
        processQueue(refreshError, null);
        isRefreshing = false;

        const path = window.location.pathname;
        const isPublicPath = path.includes("/customer") || 
                            path.includes("/login") || 
                            path.includes("/privacy-policy") || 
                            path.includes("/terms-and-conditions");

        if (
          typeof window !== "undefined" &&
          !path.includes("/login") &&
          !isPublicPath
        ) {
          window.location.href = "/login";
        }

        return Promise.reject(refreshError);
      }
    }

    // Log error to system errors collection and fetch custom mapping if exists
    if (error.response?.data?.message && typeof error.response.data.message === 'string') {
      try {
        const originalMessage = error.response.data.message;
        const pageName = typeof window !== 'undefined' ? window.location.pathname : '';
        const apiRoute = originalRequest.url || '';
        
        // Don't log if it's the logging endpoint itself failing to avoid infinite loops
        if (!originalRequest.url?.includes('/api/system-errors/log')) {
          const logRes = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/system-errors/log`, {
            originalMessage,
            pageName,
            apiRoute
          });
          
          if (logRes.data?.success && logRes.data?.customMessage) {
            error.response.data.message = logRes.data.customMessage;
            if (error.message) {
               error.message = logRes.data.customMessage;
            }
          }
        }
      } catch (logError) {
        console.error("Failed to log system error", logError);
      }
    }

    return Promise.reject(error);
  }
);
