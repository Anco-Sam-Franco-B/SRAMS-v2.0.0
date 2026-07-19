import api from "./axios";

export const reportCardsApi = {
  getAll: (params) => api.get("/report-cards", { params }),
  getById: (id) => api.get(`/report-cards/${id}`),
  generate: (data) => api.post("/report-cards/generate", data),
  publish: (data) => api.post("/report-cards/publish", data),
  update: (id, data) => api.put(`/report-cards/${id}`, data),
  delete: (id) => api.delete(`/report-cards/${id}`),
  getPromotionRecommendation: (params) =>
    api.get("/report-cards/promotion-recommendation", { params }),
};
