import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marksApi } from "../api/marks";

export function useMarks(params) {
  return useQuery({
    queryKey: ["marks", params],
    queryFn: () => marksApi.getAll(params).then((r) => r.data),
  });
}

export function useMarksByAssessment(id) {
  return useQuery({
    queryKey: ["marks", "assessment", id],
    queryFn: () => marksApi.getByAssessment(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useStudentMarks(id) {
  return useQuery({
    queryKey: ["marks", "student", id],
    queryFn: () => marksApi.getByStudent(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useEnterMarks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: marksApi.enter,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["marks"] }),
  });
}

export function useSubmitMarks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: marksApi.submit,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["marks"] }),
  });
}

export function useVerifyMarks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: marksApi.verify,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["marks"] }),
  });
}

export function useRejectMarks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: marksApi.reject,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["marks"] }),
  });
}

export function useEditRejectedMarks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: marksApi.editRejected,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["marks"] }),
  });
}

export function useWorkflowStatus(assessmentId) {
  return useQuery({
    queryKey: ["marks", "workflow", assessmentId],
    queryFn: () => marksApi.getWorkflowStatus(assessmentId).then((r) => r.data),
    enabled: !!assessmentId,
  });
}
