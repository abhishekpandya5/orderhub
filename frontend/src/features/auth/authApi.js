import api from "../../api/axios.js";
export const login = (body) => api.post("/auth/login", body);
export const register = (body) => api.post("/auth/register", body);
export const me = (signal) => api.get("/auth/me", { signal });
