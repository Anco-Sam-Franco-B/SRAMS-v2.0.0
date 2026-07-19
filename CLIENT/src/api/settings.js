import api from "./axios";

export const settingsApi = {
  getSchoolProfile: () => api.get("/settings/school-profile"),
  updateSchoolProfile: (data) => api.put("/settings/school-profile", data),
};