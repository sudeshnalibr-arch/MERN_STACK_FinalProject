import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",

  withCredentials: true,

  timeout: 15000,
});

// Separate instance prevents refresh requests from
// triggering the same response interceptor.
const refreshClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",

  withCredentials: true,

  timeout: 15000,
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<void> | null = null;

axiosInstance.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    // Do not attempt to refresh for login, register,
    // or refresh requests themselves.
    const requestUrl = originalRequest.url || "";

    if (
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = refreshClient
          .post("/auth/refresh")
          .then(() => undefined)
          .finally(() => {
            refreshPromise = null;
          });
      }

      await refreshPromise;

      // The browser now has the refreshed access cookie.
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      const publicRoutes = [
        "/login",
        "/register",
        "/verifyotp",
        "/forgot-password",
      ];

      if (
        typeof window !== "undefined" &&
        !publicRoutes.includes(window.location.pathname)
      ) {
        window.location.href = "/login";
      }

      return Promise.reject(refreshError);
    }
  },
);

export default axiosInstance;
