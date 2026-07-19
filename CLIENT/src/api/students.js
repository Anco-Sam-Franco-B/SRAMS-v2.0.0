import api from "./axios";

export const studentsApi = {
  getAll: (params) => api.get("/students", { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post("/students", data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  changePin: (id, data) => api.put(`/students/${id}/pin`, data),
  loginPin: (data) => api.post("/students/login-pin", data),
  getDashboard: () => api.get("/students/dashboard"),
};
