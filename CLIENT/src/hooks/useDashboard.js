import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "../api/dashboard";

export function useAdminStats() {
  return useQuery({
    queryKey: ["dashboard", "admin"],
    queryFn: () => dashboardApi.getAdminStats().then((r) => r.data),
  });
}

export function useTeacherStats() {
  return useQuery({
    queryKey: ["dashboard", "teacher"],
    queryFn: () => dashboardApi.getTeacherStats().then((r) => r.data),
  });
}

export function useStudentStats() {
  return useQuery({
    queryKey: ["dashboard", "student"],
    queryFn: () => dashboardApi.getStudentStats().then((r) => r.data),
  });
}
