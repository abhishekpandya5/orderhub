import axios from "axios";
import { baseURL } from "../config/env.js";
let token, onExpired;
export function setSession(value, expired) {
  token = value;
  onExpired = expired;
}
const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: { Accept: "application/json" },
});
api.interceptors.request.use((config) => {
  if (token && !["/auth/login", "/auth/register"].includes(config.url))
    config.headers.Authorization = "Bearer " + token;
  return config;
});
const messages = {
  400: "Invalid request",
  401: "Sign in again",
  403: "Access denied",
  404: "Record not found",
  409: "Data conflict",
  422: "Invalid input",
  429: "Too many requests. Try again later.",
  500: "Server error",
};
api.interceptors.response.use(
  (response) => {
    if (response.status !== 204 && response.data?.success !== true)
      throw new Error("Unexpected response. Check the API address.");
    return response.data;
  },
  (error) => {
    if (axios.isCancel(error)) throw error;
    const status = error.response?.status;
    if (
      status === 401 &&
      token &&
      error.config.headers.Authorization === "Bearer " + token
    )
      onExpired();
    const message = error.response?.data?.message;
    throw Object.assign(
      new Error(
        typeof message === "string"
          ? message
          : messages[status] ||
              "Could not reach OrderHub. Check your connection.",
      ),
      { status },
    );
  },
);
export default api;
