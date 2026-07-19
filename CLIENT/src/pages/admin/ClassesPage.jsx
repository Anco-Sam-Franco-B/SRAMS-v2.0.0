import { useState } from "react";
import { useClasses, useCreateClass, useUpdateClass, useDeleteClass } from "../../hooks/useClasses";
import { useTrades } from "../../hooks/useTrades";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import { Plus, Trash2, BookOpen, Pencil, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function ClassesPage() {
  const { data, isLoading } = useClasses();
  const { data: trades } = useTrades();
  const createClass = useCreateClass();
  const updateClass = useUpdateClass();
  const deleteClass = useDeleteClass();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", level: "", capacity: 40, trade_id: "" });
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", level: "", capacity: 40, trade_id: "" });

  const classes = data?.data || data || [];
  const tradeList = trades?.data || trades || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createClass.mutateAsync(form);
      toast.success("Class created successfully");
      setForm({ name: "", level: "", capacity: 40, trade_id: "" });
      setShowForm(false);
    } catch (error) {
      toast.error("Failed to create class");
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setEditForm({ name: item.name, level: item.level || "", capacity: item.capacity, trade_id: item.trade_id || "" });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateClass.mutateAsync({ id: editingItem.id, data: editForm });
      toast.success("Class updated successfully");
      setEditingItem(null);
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this class?")) {
      try {
        await deleteClass.mutateAsync(id);
        toast.success("Class deleted");
      } catch (error) {
        toast.error("Failed to delete");
      }
    }
  };

  return (
    <div>
      <PageHeader title="Classes" description="Manage all classes"
        action={<button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"><Plus size={16} /> Add Class</button>} />

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select value={form.trade_id} onChange={(e) => setForm({ ...form, trade_id: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">
              <option value="">Select Trade</option>
              {tradeList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name (e.g. S1A)" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <input value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} placeholder="Level (e.g. S1)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) })} placeholder="Capacity" className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <button type="submit" disabled={createClass.isPending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">Save</button>
          </div>
        </form>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : classes.length === 0 ? (
        <EmptyState icon={BookOpen} title="No classes found" description="Add your first class" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Name</th>
                <th className="px-4 py-3 font-medium text-slate-600">Level</th>
                <th className="px-4 py-3 font-medium text-slate-600">Trade</th>
                <th className="px-4 py-3 font-medium text-slate-600">Capacity</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classes.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.level || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.trade_name || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.capacity}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(c)} className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(c.id)} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EditModal isOpen={!!editingItem} onClose={() => setEditingItem(null)} title="Edit Class">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Trade *</label>
              <select value={editForm.trade_id} onChange={(e) => setEditForm({ ...editForm, trade_id: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none">
                <option value="">Select Trade</option>
                {tradeList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
              <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Level</label>
              <input value={editForm.level} onChange={(e) => setEditForm({ ...editForm, level: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Capacity</label>
              <input type="number" value={editForm.capacity} onChange={(e) => setEditForm({ ...editForm, capacity: parseInt(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={() => setEditingItem(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={updateClass.isPending} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {updateClass.isPending && <Loader2 size={16} className="animate-spin" />}
              Update
            </button>
          </div>
        </form>
      </EditModal>
    </div>
  );
}