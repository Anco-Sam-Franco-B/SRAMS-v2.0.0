import api from "./axios";

export const teacherSubjectsApi = {
  getAll: () => api.get("/teacher-subjects"),
  create: (data) => api.post("/teacher-subjects", data),
  delete: (teacherId, subjectId, classId) =>
    api.delete(`/teacher-subjects/${teacherId}/${subjectId}/${classId}`),
};
