import api from "./axios";

export const subjectsApi = {
  getAll: (params) => api.get("/subjects", { params }),
  getById: (id) => api.get(`/subjects/${id}`),
  create: (data) => api.post("/subjects", data),
  update: (id, data) => api.put(`/subjects/${id}`, data),
  delete: (id) => api.delete(`/subjects/${id}`),
};
