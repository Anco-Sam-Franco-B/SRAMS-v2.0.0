import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { classesApi } from "../api/classes";

export function useClasses(params) {
  return useQuery({
    queryKey: ["classes", params],
    queryFn: () => classesApi.getAll(params).then((r) => r.data),
  });
}

export function useCreateClass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: classesApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useUpdateClass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => classesApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useDeleteClass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: classesApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}
