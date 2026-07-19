import api from "./axios";

export const timetableApi = {
  getAll: (params) => api.get("/timetable", { params }),
  create: (data) => api.post("/timetable", data),
  update: (id, data) => api.put(`/timetable/${id}`, data),
  delete: (id) => api.delete(`/timetable/${id}`),
};
