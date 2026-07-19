import { useState } from "react";
import { useTeachers, useCreateTeacher, useDeleteTeacher } from "../../hooks/useTeachers";
import { useUsers } from "../../hooks/useUsers";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { Plus, Trash2, GraduationCap, X } from "lucide-react";

export default function TeachersPage() {
  const { data, isLoading } = useTeachers();
  const { data: usersData } = useUsers({ limit: 100 });
  const createTeacher = useCreateTeacher();
  const deleteTeacher = useDeleteTeacher();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ user_id: "", trade_id: "" });

  const teachers = data?.data || [];
  const userList = (usersData?.data || []).filter((u) => u.role_name === "Teacher" || u.role_name === "Class Teacher");

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createTeacher.mutateAsync(form);
    setForm({ user_id: "", trade_id: "" });
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader title="Teachers" description="Manage all teachers"
        action={<button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"><Plus size={16} /> Add Teacher</button>} />

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">New Teacher</h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select value={form.user_id} onChange={(e) => setForm({ ...form, user_id: e.target.value })} required className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Select User Account</option>
              {userList.map((u) => <option key={u.id} value={u.id}>{u.first_name} {u.last_name} ({u.email})</option>)}
            </select>
            <input value={form.trade_id} onChange={(e) => setForm({ ...form, trade_id: e.target.value })} placeholder="Trade ID" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="mt-3 flex justify-end">
            <button type="submit" disabled={createTeacher.isPending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {createTeacher.isPending ? "Creating..." : "Create Teacher"}
            </button>
          </div>
        </form>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : teachers.length === 0 ? (
        <EmptyState icon={GraduationCap} title="No teachers found" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Teacher</th>
                <th className="px-4 py-3 font-medium text-slate-600">Trade</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{t.first_name} {t.last_name}</td>
                  <td className="px-4 py-3 text-slate-600">{t.trade_name || "-"}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => { if (window.confirm("Delete?")) deleteTeacher.mutateAsync(t.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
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