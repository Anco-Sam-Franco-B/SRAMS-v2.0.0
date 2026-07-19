import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { studentsApi } from "../api/students";

export function useStudents(params) {
  return useQuery({
    queryKey: ["students", params],
    queryFn: () => studentsApi.getAll(params).then((r) => r.data),
  });
}

export function useStudent(id) {
  return useQuery({
    queryKey: ["students", id],
    queryFn: () => studentsApi.getById(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useCreateStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: studentsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useUpdateStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => studentsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useDeleteStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: studentsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useStudentDashboard() {
  return useQuery({
    queryKey: ["students", "dashboard"],
    queryFn: () => studentsApi.getDashboard().then((r) => r.data),
  });
}
