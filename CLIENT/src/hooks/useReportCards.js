import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { reportCardsApi } from "../api/reportCards";

export function useReportCards(params) {
  return useQuery({
    queryKey: ["reportCards", params],
    queryFn: () => reportCardsApi.getAll(params).then((r) => r.data),
  });
}

export function useReportCard(id) {
  return useQuery({
    queryKey: ["reportCards", id],
    queryFn: () => reportCardsApi.getById(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useGenerateReportCards() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reportCardsApi.generate,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reportCards"] }),
  });
}

export function usePublishReportCards() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reportCardsApi.publish,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reportCards"] }),
  });
}

export function usePromotionRecommendation(params) {
  return useQuery({
    queryKey: ["reportCards", "promotion-recommendation", params],
    queryFn: () => reportCardsApi.getPromotionRecommendation(params).then((r) => r.data),
    enabled: !!(params?.trade_id && params?.term_id),
  });
}
