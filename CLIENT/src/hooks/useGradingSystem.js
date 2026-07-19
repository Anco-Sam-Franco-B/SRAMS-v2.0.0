import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gradingSystemApi } from "../api/gradingSystem";

export function useGradingSystem() {
  return useQuery({
    queryKey: ["gradingSystem"],
    queryFn: () => gradingSystemApi.getAll().then((r) => r.data),
  });
}

export function useCreateGradingEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: gradingSystemApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["gradingSystem"] }),
  });
}

export function useUpdateGradingEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => gradingSystemApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["gradingSystem"] }),
  });
}

export function useDeleteGradingEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: gradingSystemApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["gradingSystem"] }),
  });
}
