import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadsApi } from "../api/uploads";

export function useEntityFiles(entityType, entityId) {
  return useQuery({
    queryKey: ["uploads", entityType, entityId],
    queryFn: () => uploadsApi.getFiles(entityType, entityId).then((r) => r.data),
    enabled: !!entityType && !!entityId,
  });
}

export function useUploadFile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ entityType, entityId, file }) => uploadsApi.upload(entityType, entityId, file),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["uploads", variables.entityType, variables.entityId] });
    },
  });
}

export function useDeleteFile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => uploadsApi.deleteFile(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["uploads"] });
    },
  });
}