import api from "../../api/axios.js";
export const orders = (_, signal) => api.get("/orders", { signal });
export const order = (id, signal) =>
  api.get("/orders/" + encodeURIComponent(id), { signal });
export const placeOrder = (body) => api.post("/orders", body);
