import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { attendanceApi } from "../api/attendance";

export function useAttendance(params) {
  return useQuery({
    queryKey: ["attendance", params],
    queryFn: () => attendanceApi.getAll(params).then((r) => r.data),
  });
}

export function useMarkAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: attendanceApi.mark,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance"] }),
  });
}

export function useAttendanceByClass(classId, params) {
  return useQuery({
    queryKey: ["attendance", "class", classId, params],
    queryFn: () => attendanceApi.getByClass(classId, params).then((r) => r.data),
    enabled: !!classId,
  });
}

export function useStudentAttendance(id, params) {
  return useQuery({
    queryKey: ["attendance", "student", id, params],
    queryFn: () => attendanceApi.getByStudent(id, params).then((r) => r.data),
    enabled: !!id,
  });
}

export function useAttendanceReport(params) {
  return useQuery({
    queryKey: ["attendance", "report", params],
    queryFn: () => attendanceApi.getReport(params).then((r) => r.data),
    enabled: !!(params?.class_id && params?.term_id),
  });
}
