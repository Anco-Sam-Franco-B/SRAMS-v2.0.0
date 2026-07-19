import api from "./axios";

export const teachersApi = {
  getAll: () => api.get("/teachers"),
  getById: (id) => api.get(`/teachers/${id}`),
  create: (data) => api.post("/teachers", data),
  update: (id, data) => api.put(`/teachers/${id}`, data),
  delete: (id) => api.delete(`/teachers/${id}`),
  getProfile: () => api.get("/teachers/profile"),
  getAssignments: (id) => api.get(`/teachers/${id}/assignments`),
};
