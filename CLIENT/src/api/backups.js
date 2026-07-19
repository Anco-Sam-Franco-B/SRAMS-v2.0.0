import api from "./axios";

export const backupsApi = {
  getAll: () => api.get("/backups"),
  trigger: () => api.post("/backups/trigger"),
  download: (id) => api.get(`/backups/download/${id}`, { responseType: "blob" }),
  view: (id) => api.get(`/backups/view/${id}`),
  restore: (id) => api.post(`/backups/restore/${id}`),
};
