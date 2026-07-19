import { useState } from "react";
import { useTeacherPerformanceList, useCreateTeacherPerformance, useUpdateTeacherPerformance } from "../../hooks/useTeacherPerformance";
import { useTeachers } from "../../hooks/useTeachers";
import { useAcademicYears } from "../../hooks/useAcademicYears";
import { useTerms } from "../../hooks/useTerms";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import { Star, Plus, Pencil, Loader2 } from "lucide-react";
import { getRatingColor } from "../../lib/utils";
import { toast } from "sonner";

export default function TeacherPerformancePage() {
  const { data, isLoading } = useTeacherPerformanceList();
  const createPerformance = useCreateTeacherPerformance();
  const updatePerformance = useUpdateTeacherPerformance();
  const { data: teachersData } = useTeachers();
  const { data: yearsData } = useAcademicYears();
  const { data: termsData } = useTerms();

  const records = data?.data || data || [];
  const teachers = teachersData?.data || teachersData || [];
  const academicYears = yearsData?.data || yearsData || [];
  const terms = termsData?.data || termsData || [];

  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState({
    teacher_id: "",
    academic_year_id: "",
    term_id: "",
    avg_student_marks: "",
    attendance_rate: "",
    completion_rate: "",
    rating: "Good",
  });

  const resetForm = () => {
    setForm({
      teacher_id: "",
      academic_year_id: "",
      term_id: "",
      avg_student_marks: "",
      attendance_rate: "",
      completion_rate: "",
      rating: "Good",
    });
    setEditingRecord(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (record) => {
    setEditingRecord(record);
    setForm({
      teacher_id: record.teacher_id || "",
      academic_year_id: record.academic_year_id || "",
      term_id: record.term_id || "",
      avg_student_marks: record.avg_student_marks || "",
      attendance_rate: record.attendance_rate || "",
      completion_rate: record.completion_rate || "",
      rating: record.rating || "Good",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRecord) {
        await updatePerformance.mutateAsync({ id: editingRecord.id, data: form });
        toast.success("Performance record updated");
      } else {
        await createPerformance.mutateAsync(form);
        toast.success("Performance record created");
      }
      setShowModal(false);
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to save record");
    }
  };

  return (
    <div>
      <PageHeader
        title="Teacher Performance"
        description="Teacher evaluation records"
        action={
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <Plus size={16} /> Add Record
          </button>
        }
      />

      {isLoading ? <LoadingSpinner className="py-20" /> : records.length === 0 ? (
        <EmptyState icon={Star} title="No performance records" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Teacher</th>
                <th className="px-4 py-3 font-medium text-slate-600">Avg Marks</th>
                <th className="px-4 py-3 font-medium text-slate-600">Attendance</th>
                <th className="px-4 py-3 font-medium text-slate-600">Completion</th>
                <th className="px-4 py-3 font-medium text-slate-600">Rating</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{r.first_name} {r.last_name}</td>
                  <td className="px-4 py-3 text-slate-600">{r.avg_student_marks}%</td>
                  <td className="px-4 py-3 text-slate-600">{r.attendance_rate}%</td>
                  <td className="px-4 py-3 text-slate-600">{r.completion_rate}%</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getRatingColor(r.rating)}`}>
                      {r.rating || "-"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleOpenEdit(r)}
                      className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Pencil size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      <EditModal isOpen={showModal} onClose={() => { setShowModal(false); resetForm(); }} title={editingRecord ? "Edit Performance" : "Add Performance"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Teacher</label>
            <select
              value={form.teacher_id}
              onChange={(e) => setForm({ ...form, teacher_id: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            >
              <option value="">Select Teacher</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>
              ))}
            </select>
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
              <label className="block text-sm font-medium text-slate-700 mb-1">Term</label>
              <select
                value={form.term_id}
                onChange={(e) => setForm({ ...form, term_id: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              >
                <option value="">Select Term</option>
                {terms.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Avg Marks (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.avg_student_marks}
                onChange={(e) => setForm({ ...form, avg_student_marks: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Attendance (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.attendance_rate}
                onChange={(e) => setForm({ ...form, attendance_rate: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Completion (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.completion_rate}
                onChange={(e) => setForm({ ...form, completion_rate: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Rating</label>
            <select
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            >
              <option value="Excellent">Excellent</option>
              <option value="Very Good">Very Good</option>
              <option value="Good">Good</option>
              <option value="Average">Average</option>
              <option value="Poor">Poor</option>
              <option value="Needs Improvement">Needs Improvement</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={() => { setShowModal(false); resetForm(); }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createPerformance.isPending || updatePerformance.isPending}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 flex items-center gap-2"
            >
              {(createPerformance.isPending || updatePerformance.isPending) ? <Loader2 size={16} className="animate-spin" /> : <Star size={16} />}
              {editingRecord ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </EditModal>
    </div>
  );
}