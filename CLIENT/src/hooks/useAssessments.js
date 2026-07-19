import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { assessmentsApi } from "../api/assessments";

export function useAssessments(params) {
  return useQuery({
    queryKey: ["assessments", params],
    queryFn: () => assessmentsApi.getAll(params).then((r) => r.data),
  });
}

export function useCreateAssessment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: assessmentsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assessments"] }),
  });
}

export function useUpdateAssessment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => assessmentsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assessments"] }),
  });
}

export function useDeleteAssessment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: assessmentsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assessments"] }),
  });
}
