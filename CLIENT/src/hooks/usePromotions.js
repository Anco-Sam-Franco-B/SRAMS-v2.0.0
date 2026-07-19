import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { promotionsApi } from "../api/promotions";

export function usePromotions(params) {
  return useQuery({
    queryKey: ["promotions", params],
    queryFn: () => promotionsApi.getAll(params).then((r) => r.data),
  });
}

export function usePromote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: promotionsApi.promote,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["promotions"] }),
  });
}
