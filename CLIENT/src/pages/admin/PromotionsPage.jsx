import { useState } from "react";
import { usePromotions, usePromote } from "../../hooks/usePromotions";
import { useStudents } from "../../hooks/useStudents";
import { useClasses } from "../../hooks/useClasses";
import { useAcademicYears } from "../../hooks/useAcademicYears";
import { useTrades } from "../../hooks/useTrades";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import { TrendingUp, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function PromotionsPage() {
  const { data, isLoading } = usePromotions();
  const promote = usePromote();
  const { data: studentsData } = useStudents({ limit: 100 });
  const { data: classesData } = useClasses();
  const { data: yearsData } = useAcademicYears();
  const { data: tradesData } = useTrades();

  const promotions = data?.data || data || [];
  const students = studentsData?.data || studentsData || [];
  const classes = classesData?.data || classesData || [];
  const academicYears = yearsData?.data || yearsData || [];
  const trades = tradesData?.data || tradesData || [];

  const [showPromoteModal, setShowPromoteModal] = useState(false);
  const [form, setForm] = useState({
    student_id: "",
    from_class: "",
    to_class: "",
    academic_year_id: "",
    trade_id: "",
    status: "Promote",
  });

  const handlePromote = async (e) => {
    e.preventDefault();
    try {
      await promote.mutateAsync({ promotions: [form] });
      toast.success("Student promoted successfully");
      setShowPromoteModal(false);
      setForm({ student_id: "", from_class: "", to_class: "", academic_year_id: "", trade_id: "", status: "Promote" });
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to promote student");
    }
  };

  return (
    <div>
      <PageHeader
        title="Promotions"
        description="Student promotion records"
        action={
          <button
            onClick={() => setShowPromoteModal(true)}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <Plus size={16} /> Promote Student
          </button>
        }
      />

      {isLoading ? <LoadingSpinner className="py-20" /> : promotions.length === 0 ? (
        <EmptyState icon={TrendingUp} title="No promotions found" description="Promote students at the end of each academic year" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Student</th>
                <th className="px-4 py-3 font-medium text-slate-600">From Class</th>
                <th className="px-4 py-3 font-medium text-slate-600">To Class</th>
                <th className="px-4 py-3 font-medium text-slate-600">Academic Year</th>
                <th className="px-4 py-3 font-medium text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {promotions.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{p.first_name} {p.last_name}</td>
                  <td className="px-4 py-3 text-slate-600">{p.from_class_name || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{p.to_class_name || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{p.academic_year_name || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${p.status === "Promote" ? "bg-emerald-100 text-emerald-700" : p.status === "Repeat" ? "bg-amber-100 text-amber-700" : "bg-sky-100 text-sky-700"}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Promote Modal */}
      <EditModal isOpen={showPromoteModal} onClose={() => setShowPromoteModal(false)} title="Promote Student">
        <form onSubmit={handlePromote} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Student</label>
            <select
              value={form.student_id}
              onChange={(e) => setForm({ ...form, student_id: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            >
              <option value="">Select Student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.admission_no})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">From Class</label>
              <select
                value={form.from_class}
                onChange={(e) => setForm({ ...form, from_class: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              >
                <option value="">Select Class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">To Class</label>
              <select
                value={form.to_class}
                onChange={(e) => setForm({ ...form, to_class: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              >
                <option value="">Select Class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Academic Year</label>
              <select
                value={form.academic_year_id}
                onChange={(e) => setForm({ ...form, academic_year_id: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              >
                <option value="">Select Year</option>
                {academicYears.map((y) => (
                  <option key={y.id} value={y.id}>{y.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Trade</label>
              <select
                value={form.trade_id}
                onChange={(e) => setForm({ ...form, trade_id: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              >
                <option value="">Select Trade</option>
                {trades.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            >
              <option value="Promote">Promote</option>
              <option value="Repeat">Repeat</option>
              <option value="Withdraw">Withdraw</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={() => setShowPromoteModal(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={promote.isPending}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 flex items-center gap-2"
            >
              {promote.isPending ? <Loader2 size={16} className="animate-spin" /> : <TrendingUp size={16} />}
              {promote.isPending ? "Promoting..." : "Promote"}
            </button>
          </div>
        </form>
      </EditModal>
    </div>
  );
}