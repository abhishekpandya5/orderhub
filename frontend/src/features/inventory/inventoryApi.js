import api from "../../api/axios.js";
export const inventory = (_, signal) => api.get("/inventory", { signal });
export const stock = (id, signal) => api.get("/inventory/" + id, { signal });
export const setStock = (id, quantity) =>
  api.patch("/inventory/" + id, { quantity });
