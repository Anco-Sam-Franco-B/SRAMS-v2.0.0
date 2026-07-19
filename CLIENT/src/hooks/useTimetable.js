import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { timetableApi } from "../api/timetable";

export function useTimetable(params) {
  return useQuery({
    queryKey: ["timetable", params],
    queryFn: () => timetableApi.getAll(params).then((r) => r.data),
  });
}

export function useCreateTimetableEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: timetableApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["timetable"] }),
  });
}

export function useUpdateTimetableEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => timetableApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["timetable"] }),
  });
}

export function useDeleteTimetableEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: timetableApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["timetable"] }),
  });
}
