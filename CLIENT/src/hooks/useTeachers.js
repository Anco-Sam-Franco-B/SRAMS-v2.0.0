import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { teachersApi } from "../api/teachers";

export function useTeachers() {
  return useQuery({
    queryKey: ["teachers"],
    queryFn: () => teachersApi.getAll().then((r) => r.data),
  });
}

export function useTeacher(id) {
  return useQuery({
    queryKey: ["teachers", id],
    queryFn: () => teachersApi.getById(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useTeacherProfile() {
  return useQuery({
    queryKey: ["teachers", "profile"],
    queryFn: () => teachersApi.getProfile().then((r) => r.data),
  });
}

export function useTeacherAssignments(id) {
  return useQuery({
    queryKey: ["teachers", id, "assignments"],
    queryFn: () => teachersApi.getAssignments(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useCreateTeacher() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: teachersApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teachers"] }),
  });
}

export function useUpdateTeacher() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => teachersApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teachers"] }),
  });
}

export function useDeleteTeacher() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: teachersApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teachers"] }),
  });
}
