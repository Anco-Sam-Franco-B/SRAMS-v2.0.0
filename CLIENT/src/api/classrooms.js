import api from "./axios";

export const classroomsApi = {
  getAll: () => api.get("/classrooms"),
  create: (data) => api.post("/classrooms", data),
  update: (id, data) => api.put(`/classrooms/${id}`, data),
  delete: (id) => api.delete(`/classrooms/${id}`),
};
