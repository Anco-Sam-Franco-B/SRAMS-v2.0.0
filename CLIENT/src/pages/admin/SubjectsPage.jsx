import { useState } from "react";
import { useSubjects, useCreateSubject, useUpdateSubject, useDeleteSubject } from "../../hooks/useSubjects";
import { useTrades } from "../../hooks/useTrades";
import { useClasses } from "../../hooks/useClasses";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import { Plus, Trash2, Library, Pencil, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function SubjectsPage() {
  const { data, isLoading } = useSubjects();
  const { data: trades } = useTrades();
  const { data: classes } = useClasses();
  const createSubject = useCreateSubject();
  const updateSubject = useUpdateSubject();
  const deleteSubject = useDeleteSubject();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: "", name: "", weight: 100, trade_id: "", class_id: "" });
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ code: "", name: "", weight: 100, trade_id: "", class_id: "" });

  const subjects = data?.data || data || [];
  const tradeList = trades?.data || trades || [];
  const classList = classes?.data || classes || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createSubject.mutateAsync(form);
      toast.success("Subject created successfully");
      setForm({ code: "", name: "", weight: 100, trade_id: "", class_id: "" });
      setShowForm(false);
    } catch (error) {
      toast.error("Failed to create subject");
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setEditForm({ code: item.code || "", name: item.name, weight: item.weight, trade_id: item.trade_id || "", class_id: item.class_id || "" });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateSubject.mutateAsync({ id: editingItem.id, data: editForm });
      toast.success("Subject updated successfully");
      setEditingItem(null);
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update");
    }
  };

  return (
    <div>
      <PageHeader title="Subjects" description="Manage all subjects"
        action={<button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"><Plus size={16} /> Add Subject</button>} />

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Code (e.g. MATH101)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name (e.g. Mathematics)" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <input type="number" value={form.weight} onChange={(e) => setForm({ ...form, weight: parseFloat(e.target.value) })} placeholder="Weight" className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <select value={form.trade_id} onChange={(e) => setForm({ ...form, trade_id: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">All Trades</option>
              {tradeList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <select value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">All Classes</option>
              {classList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button type="submit" disabled={createSubject.isPending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">Save</button>
          </div>
        </form>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : subjects.length === 0 ? (
        <EmptyState icon={Library} title="No subjects found" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Code</th>
                <th className="px-4 py-3 font-medium text-slate-600">Name</th>
                <th className="px-4 py-3 font-medium text-slate-600">Trade</th>
                <th className="px-4 py-3 font-medium text-slate-600">Class</th>
                <th className="px-4 py-3 font-medium text-slate-600">Weight</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subjects.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-primary">{s.code || "-"}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{s.name}</td>
                  <td className="px-4 py-3 text-slate-600">{s.trade_name || "All"}</td>
                  <td className="px-4 py-3 text-slate-600">{s.class_name || "All"}</td>
                  <td className="px-4 py-3 text-slate-600">{s.weight}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(s)} className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Pencil size={16} /></button>
                      <button onClick={() => { if (window.confirm("Delete?")) deleteSubject.mutateAsync(s.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EditModal isOpen={!!editingItem} onClose={() => setEditingItem(null)} title="Edit Subject">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Code</label>
              <input value={editForm.code} onChange={(e) => setEditForm({ ...editForm, code: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
              <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Weight</label>
              <input type="number" value={editForm.weight} onChange={(e) => setEditForm({ ...editForm, weight: parseFloat(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Trade</label>
              <select value={editForm.trade_id} onChange={(e) => setEditForm({ ...editForm, trade_id: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="">All Trades</option>
                {tradeList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={() => setEditingItem(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={updateSubject.isPending} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {updateSubject.isPending && <Loader2 size={16} className="animate-spin" />}
              Update
            </button>
          </div>
        </form>
      </EditModal>
    </div>
  );
}