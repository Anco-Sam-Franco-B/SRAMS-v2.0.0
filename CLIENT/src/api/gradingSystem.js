import api from "./axios";

export const gradingSystemApi = {
  getAll: () => api.get("/grading-system"),
  getById: (id) => api.get(`/grading-system/${id}`),
  create: (data) => api.post("/grading-system", data),
  update: (id, data) => api.put(`/grading-system/${id}`, data),
  delete: (id) => api.delete(`/grading-system/${id}`),
};
