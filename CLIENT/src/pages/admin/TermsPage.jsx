import { useState } from "react";
import { useTerms, useCreateTerm, useUpdateTerm, useDeleteTerm, useSetCurrentTerm } from "../../hooks/useTerms";
import { useAcademicYears } from "../../hooks/useAcademicYears";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import { Plus, Trash2, Star, CalendarDays, Pencil, Loader2 } from "lucide-react";
import { formatDate } from "../../lib/utils";
import { toast } from "sonner";

export default function TermsPage() {
  const { data, isLoading } = useTerms();
  const { data: years } = useAcademicYears();
  const createTerm = useCreateTerm();
  const updateTerm = useUpdateTerm();
  const deleteTerm = useDeleteTerm();
  const setCurrent = useSetCurrentTerm();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", academic_year_id: "", start_date: "", end_date: "" });
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", academic_year_id: "", start_date: "", end_date: "" });

  const terms = data?.data || data || [];
  const yearList = years?.data || years || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTerm.mutateAsync(form);
      toast.success("Term created");
      setForm({ name: "", academic_year_id: "", start_date: "", end_date: "" });
      setShowForm(false);
    } catch (error) {
      toast.error("Failed to create");
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setEditForm({ name: item.name, academic_year_id: item.academic_year_id || "", start_date: item.start_date?.split("T")[0] || "", end_date: item.end_date?.split("T")[0] || "" });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateTerm.mutateAsync({ id: editingItem.id, data: editForm });
      toast.success("Term updated");
      setEditingItem(null);
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update");
    }
  };

  return (
    <div>
      <PageHeader title="Terms" description="Manage terms/semesters"
        action={<button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"><Plus size={16} /> Add Term</button>} />

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select value={form.academic_year_id} onChange={(e) => setForm({ ...form, academic_year_id: e.target.value })} required className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Select Year</option>
              {yearList.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
            </select>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name (e.g. Term 1)" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" disabled={createTerm.isPending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">Save</button>
          </div>
        </form>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : terms.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No terms found" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Name</th>
                <th className="px-4 py-3 font-medium text-slate-600">Academic Year</th>
                <th className="px-4 py-3 font-medium text-slate-600">Start</th>
                <th className="px-4 py-3 font-medium text-slate-600">End</th>
                <th className="px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {terms.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{t.name}</td>
                  <td className="px-4 py-3 text-slate-600">{t.academic_year_name || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(t.start_date)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(t.end_date)}</td>
                  <td className="px-4 py-3">
                    {t.is_current ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700"><Star size={12} /> Current</span>
                    ) : (
                      <button onClick={() => setCurrent.mutateAsync(t.id)} className="text-xs text-primary hover:underline">Set Current</button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(t)} className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Pencil size={16} /></button>
                      <button onClick={() => { if (window.confirm("Delete?")) deleteTerm.mutateAsync(t.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EditModal isOpen={!!editingItem} onClose={() => setEditingItem(null)} title="Edit Term">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Academic Year *</label>
            <select value={editForm.academic_year_id} onChange={(e) => setEditForm({ ...editForm, academic_year_id: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none">
              <option value="">Select Year</option>
              {yearList.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
            <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
              <input type="date" value={editForm.start_date} onChange={(e) => setEditForm({ ...editForm, start_date: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
              <input type="date" value={editForm.end_date} onChange={(e) => setEditForm({ ...editForm, end_date: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={() => setEditingItem(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={updateTerm.isPending} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {updateTerm.isPending && <Loader2 size={16} className="animate-spin" />}
              Update
            </button>
          </div>
        </form>
      </EditModal>
    </div>
  );
}