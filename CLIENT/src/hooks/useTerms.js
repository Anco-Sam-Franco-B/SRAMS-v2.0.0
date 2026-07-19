import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { termsApi } from "../api/terms";

export function useTerms() {
  return useQuery({
    queryKey: ["terms"],
    queryFn: () => termsApi.getAll().then((r) => r.data),
  });
}

export function useCreateTerm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: termsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["terms"] }),
  });
}

export function useUpdateTerm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => termsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["terms"] }),
  });
}

export function useDeleteTerm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: termsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["terms"] }),
  });
}

export function useSetCurrentTerm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: termsApi.setCurrent,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["terms"] }),
  });
}
