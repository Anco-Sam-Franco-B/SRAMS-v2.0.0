import { useBackups, useTriggerBackup, useRestoreBackup } from "../../hooks/useBackups";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { Database, Download, RotateCcw, RefreshCw } from "lucide-react";
import { formatDateTime } from "../../lib/utils";
import { toast } from "sonner";

export default function BackupsPage() {
  const { data, isLoading } = useBackups();
  const triggerBackup = useTriggerBackup();
  const restoreBackup = useRestoreBackup();

  const backups = data?.data || data || [];

  const handleRestore = async (id) => {
    if (window.confirm("This will overwrite the current database. Are you sure?")) {
      try {
        await restoreBackup.mutateAsync(id);
        toast.success("Database restored successfully");
      } catch (error) {
        toast.error("Failed to restore database");
      }
    }
  };

  return (
    <div>
      <PageHeader title="Database Backups" description="Manage database backups"
        action={
          <button onClick={() => triggerBackup.mutateAsync()} disabled={triggerBackup.isPending} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
            <RefreshCw size={16} className={triggerBackup.isPending ? "animate-spin" : ""} />
            {triggerBackup.isPending ? "Backing up..." : "Trigger Backup"}
          </button>
        } />

      {isLoading ? <LoadingSpinner className="py-20" /> : backups.length === 0 ? (
        <EmptyState icon={Database} title="No backups found" description="Trigger your first backup" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">File</th>
                <th className="px-4 py-3 font-medium text-slate-600">Size</th>
                <th className="px-4 py-3 font-medium text-slate-600">Type</th>
                <th className="px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="px-4 py-3 font-medium text-slate-600">Created</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {backups.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{b.file_name}</td>
                  <td className="px-4 py-3 text-slate-600">{b.file_size ? `${(b.file_size / 1024).toFixed(1)} KB` : "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{b.backup_type}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${b.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDateTime(b.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Download size={16} /></button>
                      <button onClick={() => handleRestore(b.id)} className="rounded p-1 text-slate-400 hover:bg-amber-50 hover:text-amber-600"><RotateCcw size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}