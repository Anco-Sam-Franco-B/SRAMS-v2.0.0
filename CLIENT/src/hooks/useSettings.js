import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "../api/settings";

export function useSchoolProfile() {
  return useQuery({
    queryKey: ["settings", "school-profile"],
    queryFn: () => settingsApi.getSchoolProfile().then((r) => r.data),
  });
}

export function useUpdateSchoolProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => settingsApi.updateSchoolProfile(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "school-profile"] });
    },
  });
}