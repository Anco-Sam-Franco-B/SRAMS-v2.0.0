import api from "./axios";

export const attendanceApi = {
  getAll: (params) => api.get("/attendance", { params }),
  mark: (data) => api.post("/attendance/mark", data),
  getByClass: (classId, params) => api.get(`/attendance/class/${classId}`, { params }),
  getByStudent: (id, params) => api.get(`/attendance/student/${id}`, { params }),
  getReport: (params) => api.get("/attendance/report", { params }),
};
