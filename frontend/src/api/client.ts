import axios, { AxiosError } from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL !== undefined 
  ? import.meta.env.VITE_API_BASE_URL 
  : "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 seconds default timeout
});

// Centralized error interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    let userMessage = "An unexpected error occurred.";

    if (error.response) {
      const status = error.response.status;
      const detail = (error.response.data as any)?.detail;

      // Preserve safe backend validation details if provided as a simple string
      const safeDetail = typeof detail === "string" && detail.length < 200 ? detail : null;

      if (status === 400) {
        userMessage = safeDetail || "Your request could not be processed. Please check the dataset and try again.";
      } else if (status === 404) {
        userMessage = safeDetail || "The requested resource could not be found.";
      } else if (status === 429) {
        userMessage = "Too many requests. Please wait a moment and try again.";
      } else if (status === 422) {
        userMessage = safeDetail || "The submitted data is invalid. Please check the required fields.";
      } else if (status >= 500) {
        userMessage = "The server encountered an error. Please try again.";
      } else {
        userMessage = safeDetail || `Server error (${status}). Please try again.`;
      }
    } else if (error.request) {
      // Network errors or Timeouts
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        userMessage = "The request took too long to complete. Please try again.";
      } else {
        userMessage = "Unable to connect to the DataPilot API. Please check that the backend is running.";
      }
    }

    // Pass the formatted user-friendly message forward
    return Promise.reject(new Error(userMessage));
  }
);
