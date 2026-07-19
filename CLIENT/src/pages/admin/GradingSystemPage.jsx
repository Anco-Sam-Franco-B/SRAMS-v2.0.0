import { useState } from "react";
import { useGradingSystem, useCreateGradingEntry, useUpdateGradingEntry, useDeleteGradingEntry } from "../../hooks/useGradingSystem";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import { Plus, Trash2, BarChart3, Pencil, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function GradingSystemPage() {
  const { data, isLoading } = useGradingSystem();
  const createEntry = useCreateGradingEntry();
  const updateEntry = useUpdateGradingEntry();
  const deleteEntry = useDeleteGradingEntry();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ grade: "", min_mark: 0, max_mark: 100, remarks: "" });
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ grade: "", min_mark: 0, max_mark: 100, remarks: "" });

  const entries = data?.data || data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createEntry.mutateAsync(form);
      toast.success("Grade created");
      setForm({ grade: "", min_mark: 0, max_mark: 100, remarks: "" });
      setShowForm(false);
    } catch (error) {
      toast.error("Failed to create");
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setEditForm({ grade: item.grade, min_mark: item.min_mark, max_mark: item.max_mark, remarks: item.remarks || "" });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateEntry.mutateAsync({ id: editingItem.id, data: editForm });
      toast.success("Grade updated");
      setEditingItem(null);
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update");
    }
  };

  return (
    <div>
      <PageHeader title="Grading System" description="Manage grade scale"
        action={<button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"><Plus size={16} /> Add Grade</button>} />

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} placeholder="Grade (e.g. A)" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="number" value={form.min_mark} onChange={(e) => setForm({ ...form, min_mark: parseFloat(e.target.value) })} placeholder="Min Mark" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="number" value={form.max_mark} onChange={(e) => setForm({ ...form, max_mark: parseFloat(e.target.value) })} placeholder="Max Mark" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} placeholder="Remarks" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Save</button>
          </div>
        </form>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : entries.length === 0 ? (
        <EmptyState icon={BarChart3} title="No grading entries" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Grade</th>
                <th className="px-4 py-3 font-medium text-slate-600">Min Mark</th>
                <th className="px-4 py-3 font-medium text-slate-600">Max Mark</th>
                <th className="px-4 py-3 font-medium text-slate-600">Remarks</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-bold text-primary">{g.grade}</td>
                  <td className="px-4 py-3 text-slate-600">{g.min_mark}</td>
                  <td className="px-4 py-3 text-slate-600">{g.max_mark}</td>
                  <td className="px-4 py-3 text-slate-600">{g.remarks || "-"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(g)} className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Pencil size={16} /></button>
                      <button onClick={() => { if (window.confirm("Delete?")) deleteEntry.mutateAsync(g.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EditModal isOpen={!!editingItem} onClose={() => setEditingItem(null)} title="Edit Grade">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Grade *</label>
            <input value={editForm.grade} onChange={(e) => setEditForm({ ...editForm, grade: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Min Mark</label>
              <input type="number" value={editForm.min_mark} onChange={(e) => setEditForm({ ...editForm, min_mark: parseFloat(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Max Mark</label>
              <input type="number" value={editForm.max_mark} onChange={(e) => setEditForm({ ...editForm, max_mark: parseFloat(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Remarks</label>
            <input value={editForm.remarks} onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={() => setEditingItem(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={updateEntry.isPending} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {updateEntry.isPending && <Loader2 size={16} className="animate-spin" />}
              Update
            </button>
          </div>
        </form>
      </EditModal>
    </div>
  );
}