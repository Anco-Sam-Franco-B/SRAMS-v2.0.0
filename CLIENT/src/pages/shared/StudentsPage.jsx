import { useState } from "react";
import { useStudents, useCreateStudent, useDeleteStudent } from "../../hooks/useStudents";
import { useTrades } from "../../hooks/useTrades";
import { useClasses } from "../../hooks/useClasses";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { Plus, Search, Trash2, Eye, Users, X } from "lucide-react";

export default function StudentsPage() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const { data, isLoading } = useStudents({ search: search || undefined, limit: 100 });
  const { data: trades } = useTrades();
  const { data: classes } = useClasses();
  const createStudent = useCreateStudent();
  const deleteStudent = useDeleteStudent();

  const students = data?.data || [];
  const tradeList = trades?.data || trades || [];
  const classList = classes?.data || classes || [];
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", gender: "", nationality: "", phone: "", date_of_birth: "", trade_id: "", class_id: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createStudent.mutateAsync(form);
    setForm({ first_name: "", last_name: "", email: "", gender: "", nationality: "", phone: "", date_of_birth: "", trade_id: "", class_id: "" });
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader title="Students" description="Manage all students"
        action={<button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"><Plus size={16} /> Add Student</button>} />

      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">New Student</h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} placeholder="First name" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} placeholder="Last name" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Gender</option><option>Male</option><option>Female</option>
            </select>
            <select value={form.trade_id} onChange={(e) => setForm({ ...form, trade_id: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Select Trade</option>
              {tradeList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <select value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Select Class</option>
              {classList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button type="submit" disabled={createStudent.isPending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">Save</button>
          </div>
        </form>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : students.length === 0 ? (
        <EmptyState icon={Users} title="No students found" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Student</th>
                <th className="px-4 py-3 font-medium text-slate-600">Admission No</th>
                <th className="px-4 py-3 font-medium text-slate-600">Class</th>
                <th className="px-4 py-3 font-medium text-slate-600">Trade</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{s.first_name} {s.last_name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.admission_no}</td>
                  <td className="px-4 py-3 text-slate-600">{s.class_name || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{s.trade_name || "-"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setSelected(s)} className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Eye size={16} /></button>
                      <button onClick={() => { if (window.confirm("Delete?")) deleteStudent.mutateAsync(s.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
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