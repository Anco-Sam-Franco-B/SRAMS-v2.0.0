import api from "./axios";

export const analyticsApi = {
  getPerformance: (params) => api.get("/analytics/performance", { params }),
  getAttendanceTrends: (params) => api.get("/analytics/attendance-trends", { params }),
  getSubjectAnalysis: () => api.get("/analytics/subject-analysis"),
  getTeacherPerformance: () => api.get("/analytics/teacher-performance"),
};
