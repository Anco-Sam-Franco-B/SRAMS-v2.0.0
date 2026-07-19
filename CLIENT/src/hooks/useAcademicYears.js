import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { academicYearsApi } from "../api/academicYears";

export function useAcademicYears() {
  return useQuery({
    queryKey: ["academicYears"],
    queryFn: () => academicYearsApi.getAll().then((r) => r.data),
  });
}

export function useCreateAcademicYear() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: academicYearsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["academicYears"] }),
  });
}

export function useUpdateAcademicYear() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => academicYearsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["academicYears"] }),
  });
}

export function useDeleteAcademicYear() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: academicYearsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["academicYears"] }),
  });
}

export function useSetCurrentAcademicYear() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: academicYearsApi.setCurrent,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["academicYears"] }),
  });
}
