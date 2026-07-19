import api from "./axios";

export const academicYearsApi = {
  getAll: () => api.get("/academic-years"),
  getById: (id) => api.get(`/academic-years/${id}`),
  create: (data) => api.post("/academic-years", data),
  update: (id, data) => api.put(`/academic-years/${id}`, data),
  delete: (id) => api.delete(`/academic-years/${id}`),
  setCurrent: (id) => api.put(`/academic-years/${id}/set-current`),
};
