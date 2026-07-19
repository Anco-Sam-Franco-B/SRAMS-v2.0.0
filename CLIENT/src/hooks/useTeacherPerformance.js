import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { teacherPerformanceApi } from "../api/teacherPerformance";

export function useTeacherPerformanceList(params) {
  return useQuery({
    queryKey: ["teacherPerformance", params],
    queryFn: () => teacherPerformanceApi.getAll(params).then((r) => r.data),
  });
}

export function useCreateTeacherPerformance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: teacherPerformanceApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teacherPerformance"] }),
  });
}

export function useUpdateTeacherPerformance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => teacherPerformanceApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teacherPerformance"] }),
  });
}
