import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "../api/analytics";

export function usePerformanceAnalytics(params) {
  return useQuery({
    queryKey: ["analytics", "performance", params],
    queryFn: () => analyticsApi.getPerformance(params).then((r) => r.data),
  });
}

export function useAttendanceTrends(params) {
  return useQuery({
    queryKey: ["analytics", "attendanceTrends", params],
    queryFn: () => analyticsApi.getAttendanceTrends(params).then((r) => r.data),
  });
}

export function useSubjectAnalysis() {
  return useQuery({
    queryKey: ["analytics", "subjectAnalysis"],
    queryFn: () => analyticsApi.getSubjectAnalysis().then((r) => r.data),
  });
}
