import api from "./axios";

export const uploadsApi = {
  upload: (entityType, entityId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/upload/${entityType}/${entityId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getFiles: async (entityType, entityId) => {
    const response = await api.get(`/upload/${entityType}/${entityId}`);
    // Fix file_url to be an absolute path from server root
    if (response.data?.data) {
      response.data.data = response.data.data.map((file) => ({
        ...file,
        file_url: file.file_url.startsWith("/") ? file.file_url : `/${file.file_url}`,
      }));
    }
    return response;
  },
  deleteFile: (id) => api.delete(`/upload/${id}`),
};

// Helper to get full file URL
export function getFileUrl(fileUrl) {
  if (!fileUrl) return "";
  return fileUrl.startsWith("/") ? fileUrl : `/${fileUrl}`;
}
