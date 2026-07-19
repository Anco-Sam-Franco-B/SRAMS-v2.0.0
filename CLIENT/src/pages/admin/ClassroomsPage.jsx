import { useState } from "react";
import { useClassrooms, useCreateClassroom, useUpdateClassroom, useDeleteClassroom } from "../../hooks/useClassrooms";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import { Plus, Trash2, Building, Pencil, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function ClassroomsPage() {
  const { data, isLoading } = useClassrooms();
  const createClassroom = useCreateClassroom();
  const updateClassroom = useUpdateClassroom();
  const deleteClassroom = useDeleteClassroom();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", capacity: 40, building: "", room_type: "" });
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", code: "", capacity: 40, building: "", room_type: "" });

  const classrooms = data?.data || data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createClassroom.mutateAsync(form);
      toast.success("Classroom created");
      setForm({ name: "", code: "", capacity: 40, building: "", room_type: "" });
      setShowForm(false);
    } catch (error) {
      toast.error("Failed to create");
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setEditForm({ name: item.name, code: item.code || "", capacity: item.capacity, building: item.building || "", room_type: item.room_type || "" });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateClassroom.mutateAsync({ id: editingItem.id, data: editForm });
      toast.success("Classroom updated");
      setEditingItem(null);
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update");
    }
  };

  return (
    <div>
      <PageHeader title="Classrooms" description="Manage physical classrooms"
        action={<button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"><Plus size={16} /> Add Classroom</button>} />

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name (e.g. Room 101)" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Code (e.g. R101)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) })} placeholder="Capacity" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} placeholder="Building" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={form.room_type} onChange={(e) => setForm({ ...form, room_type: e.target.value })} placeholder="Room Type" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Save</button>
          </div>
        </form>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : classrooms.length === 0 ? (
        <EmptyState icon={Building} title="No classrooms found" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Name</th>
                <th className="px-4 py-3 font-medium text-slate-600">Code</th>
                <th className="px-4 py-3 font-medium text-slate-600">Capacity</th>
                <th className="px-4 py-3 font-medium text-slate-600">Building</th>
                <th className="px-4 py-3 font-medium text-slate-600">Type</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classrooms.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-primary">{c.code || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.capacity}</td>
                  <td className="px-4 py-3 text-slate-600">{c.building || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.room_type || "-"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(c)} className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Pencil size={16} /></button>
                      <button onClick={() => { if (window.confirm("Delete?")) deleteClassroom.mutateAsync(c.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EditModal isOpen={!!editingItem} onClose={() => setEditingItem(null)} title="Edit Classroom">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
              <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Code</label>
              <input value={editForm.code} onChange={(e) => setEditForm({ ...editForm, code: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Capacity</label>
              <input type="number" value={editForm.capacity} onChange={(e) => setEditForm({ ...editForm, capacity: parseInt(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Building</label>
              <input value={editForm.building} onChange={(e) => setEditForm({ ...editForm, building: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={() => setEditingItem(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={updateClassroom.isPending} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {updateClassroom.isPending && <Loader2 size={16} className="animate-spin" />}
              Update
            </button>
          </div>
        </form>
      </EditModal>
    </div>
  );
}