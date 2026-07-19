import api from "./axios";

export const termsApi = {
  getAll: () => api.get("/terms"),
  getById: (id) => api.get(`/terms/${id}`),
  create: (data) => api.post("/terms", data),
  update: (id, data) => api.put(`/terms/${id}`, data),
  delete: (id) => api.delete(`/terms/${id}`),
  setCurrent: (id) => api.put(`/terms/${id}/set-current`),
};
