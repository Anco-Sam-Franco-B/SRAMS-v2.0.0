import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { classroomsApi } from "../api/classrooms";

export function useClassrooms() {
  return useQuery({
    queryKey: ["classrooms"],
    queryFn: () => classroomsApi.getAll().then((r) => r.data),
  });
}

export function useCreateClassroom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: classroomsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classrooms"] }),
  });
}

export function useUpdateClassroom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => classroomsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classrooms"] }),
  });
}

export function useDeleteClassroom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: classroomsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classrooms"] }),
  });
}
