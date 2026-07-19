import api from "./axios";

export const teacherPerformanceApi = {
  getAll: (params) => api.get("/teacher-performance", { params }),
  create: (data) => api.post("/teacher-performance", data),
  update: (id, data) => api.put(`/teacher-performance/${id}`, data),
};
