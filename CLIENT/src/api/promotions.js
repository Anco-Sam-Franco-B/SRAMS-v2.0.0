import api from "./axios";

export const promotionsApi = {
  getAll: (params) => api.get("/promotions", { params }),
  promote: (data) => api.post("/promotions/promote", data),
};
