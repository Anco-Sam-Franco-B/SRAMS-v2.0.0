import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { backupsApi } from "../api/backups";

export function useBackups() {
  return useQuery({
    queryKey: ["backups"],
    queryFn: () => backupsApi.getAll().then((r) => r.data),
  });
}

export function useTriggerBackup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: backupsApi.trigger,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["backups"] }),
  });
}

export function useRestoreBackup() {
  return useMutation({ mutationFn: backupsApi.restore });
}
