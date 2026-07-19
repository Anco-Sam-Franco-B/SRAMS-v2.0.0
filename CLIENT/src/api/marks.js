import api from "./axios";

export const marksApi = {
  getAll: (params) => api.get("/marks", { params }),
  enter: (data) => api.post("/marks/enter", data),
  getByAssessment: (id) => api.get(`/marks/assessment/${id}`),
  getByStudent: (id) => api.get(`/marks/student/${id}`),
  submit: (data) => api.post("/marks/submit", data),
  verify: (data) => api.post("/marks/verify", data),
  reject: (data) => api.post("/marks/reject", data),
  editRejected: (data) => api.post("/marks/edit-rejected", data),
  getWorkflowStatus: (assessmentId) => api.get(`/marks/workflow/${assessmentId}`),
};
