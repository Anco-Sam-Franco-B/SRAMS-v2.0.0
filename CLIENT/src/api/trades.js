import api from "./axios";

export const tradesApi = {
  getAll: () => api.get("/trades"),
  getById: (id) => api.get(`/trades/${id}`),
  create: (data) => api.post("/trades", data),
  update: (id, data) => api.put(`/trades/${id}`, data),
  delete: (id) => api.delete(`/trades/${id}`),
};
