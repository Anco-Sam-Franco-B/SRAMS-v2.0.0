import api from "./axios";

export const authApi = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  refreshToken: () => api.post("/auth/refresh"),
  me: () => api.get("/auth/me"),
  forgotPassword: (data) => api.post("/auth/forgot-password", data),
  resetPassword: (data) => api.post("/auth/reset-password", data),
  changePassword: (data) => api.post("/auth/change-password", data),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  resendVerification: (data) => api.post("/auth/resend-verification", data),
  enable2FA: () => api.post("/auth/2fa/enable"),
  confirm2FA: (data) => api.post("/auth/2fa/confirm", data),
  disable2FA: () => api.post("/auth/2fa/disable"),
  verify2FA: (data) => api.post("/auth/2fa/verify", data),
  sendOtp: (data) => api.post("/auth/otp/send", data),
  verifyOtp: (data) => api.post("/auth/otp/verify", data),
};
