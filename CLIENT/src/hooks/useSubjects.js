import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { subjectsApi } from "../api/subjects";

export function useSubjects(params) {
  return useQuery({
    queryKey: ["subjects", params],
    queryFn: () => subjectsApi.getAll(params).then((r) => r.data),
  });
}

export function useCreateSubject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: subjectsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subjects"] }),
  });
}

export function useUpdateSubject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => subjectsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subjects"] }),
  });
}

export function useDeleteSubject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: subjectsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subjects"] }),
  });
}
