import api from "../../api/axios.js";
export const products = (params, signal) =>
  api.get("/products", { params, signal });
export const categories = (_, signal) => api.get("/categories", { signal });
export const product = (id, signal) => api.get("/products/" + id, { signal });
export const saveProduct = (id, body) =>
  id ? api.patch("/products/" + id, body) : api.post("/products", body);
export const removeProduct = (id) => api.delete("/products/" + id);
export const createCategory = (body) => api.post("/categories", body);
