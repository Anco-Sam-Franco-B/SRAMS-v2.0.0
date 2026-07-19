import { useState } from "react";
import { useAcademicYears, useCreateAcademicYear, useUpdateAcademicYear, useDeleteAcademicYear, useSetCurrentAcademicYear } from "../../hooks/useAcademicYears";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import { Plus, Trash2, Star, Calendar, Pencil, Loader2 } from "lucide-react";
import { formatDate } from "../../lib/utils";
import { toast } from "sonner";

export default function AcademicYearsPage() {
  const { data, isLoading } = useAcademicYears();
  const createYear = useCreateAcademicYear();
  const updateYear = useUpdateAcademicYear();
  const deleteYear = useDeleteAcademicYear();
  const setCurrent = useSetCurrentAcademicYear();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", start_date: "", end_date: "" });
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", start_date: "", end_date: "" });

  const years = data?.data || data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createYear.mutateAsync(form);
      toast.success("Academic year created");
      setForm({ name: "", start_date: "", end_date: "" });
      setShowForm(false);
    } catch (error) {
      toast.error("Failed to create");
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setEditForm({ name: item.name, start_date: item.start_date?.split("T")[0] || "", end_date: item.end_date?.split("T")[0] || "" });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateYear.mutateAsync({ id: editingItem.id, data: editForm });
      toast.success("Academic year updated");
      setEditingItem(null);
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update");
    }
  };

  return (
    <div>
      <PageHeader title="Academic Years" description="Manage academic years"
        action={<button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"><Plus size={16} /> Add Year</button>} />

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name (e.g. 2026)" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" disabled={createYear.isPending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">Save</button>
          </div>
        </form>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : years.length === 0 ? (
        <EmptyState icon={Calendar} title="No academic years found" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Name</th>
                <th className="px-4 py-3 font-medium text-slate-600">Start Date</th>
                <th className="px-4 py-3 font-medium text-slate-600">End Date</th>
                <th className="px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {years.map((y) => (
                <tr key={y.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{y.name}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(y.start_date)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(y.end_date)}</td>
                  <td className="px-4 py-3">
                    {y.is_current ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        <Star size={12} /> Current
                      </span>
                    ) : (
                      <button onClick={() => setCurrent.mutateAsync(y.id)} className="text-xs text-primary hover:underline">Set Current</button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(y)} className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Pencil size={16} /></button>
                      <button onClick={() => { if (window.confirm("Delete?")) deleteYear.mutateAsync(y.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EditModal isOpen={!!editingItem} onClose={() => setEditingItem(null)} title="Edit Academic Year">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
            <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date *</label>
              <input type="date" value={editForm.start_date} onChange={(e) => setEditForm({ ...editForm, start_date: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End Date *</label>
              <input type="date" value={editForm.end_date} onChange={(e) => setEditForm({ ...editForm, end_date: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={() => setEditingItem(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={updateYear.isPending} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {updateYear.isPending && <Loader2 size={16} className="animate-spin" />}
              Update
            </button>
          </div>
        </form>
      </EditModal>
    </div>
  );
}