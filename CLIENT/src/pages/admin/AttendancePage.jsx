import { useState } from "react";
import { useAttendance, useMarkAttendance } from "../../hooks/useAttendance";
import { useStudents } from "../../hooks/useStudents";
import { useClasses } from "../../hooks/useClasses";
import { useSubjects } from "../../hooks/useSubjects";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { CheckSquare, Plus, X } from "lucide-react";
import { ATTENDANCE_COLORS, ATTENDANCE_STATUS } from "../../lib/constants";
import useAuthStore from "../../stores/authStore";

export default function AttendancePage() {
  const user = useAuthStore((s) => s.user);
  const isTeacher = user?.role === "Teacher" || user?.role === "Class Teacher";

  const [filters, setFilters] = useState({ class_id: "", subject_id: "" });
  const { data, isLoading } = useAttendance(filters.class_id ? filters : undefined);
  const { data: students } = useStudents();
  const { data: classes } = useClasses();
  const { data: subjects } = useSubjects();
  const markAttendance = useMarkAttendance();

  const [showForm, setShowForm] = useState(false);
  const [attendanceEntries, setAttendanceEntries] = useState([]);

  const records = data?.data || data || [];
  const studentList = students?.data || [];
  const classList = classes?.data || [];
  const subjectList = subjects?.data || [];

  const startMarkAttendance = () => {
    setAttendanceEntries(studentList.slice(0, 20).map((s) => ({
      student_id: s.id,
      class_id: s.class_id,
      subject_id: "",
      trade_id: s.trade_id,
      attendance_date: new Date().toISOString().split("T")[0],
      status: "PRESENT",
    })));
    setShowForm(true);
  };

  const handleStatusChange = (index, status) => {
    const updated = [...attendanceEntries];
    updated[index].status = status;
    setAttendanceEntries(updated);
  };

  const handleSubmitAttendance = async () => {
    if (attendanceEntries.length === 0) return;
    await markAttendance.mutateAsync({ attendance: attendanceEntries });
    setShowForm(false);
    setAttendanceEntries([]);
  };

  return (
    <div>
      <PageHeader title="Attendance" description="View and manage attendance records"
        action={isTeacher ? (
          <button onClick={startMarkAttendance} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
            <Plus size={16} /> Mark Attendance
          </button>
        ) : null} />

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <select value={filters.class_id} onChange={(e) => setFilters({ ...filters, class_id: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All Classes</option>
          {classList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filters.subject_id} onChange={(e) => setFilters({ ...filters, subject_id: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All Subjects</option>
          {subjectList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Attendance Marking Form */}
      {showForm && (
        <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">Mark Attendance</h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200">
                <tr>
                  <th className="pb-2 font-medium text-slate-600">Student</th>
                  <th className="pb-2 font-medium text-slate-600">Date</th>
                  <th className="pb-2 font-medium text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendanceEntries.map((entry, i) => (
                  <tr key={i}>
                    <td className="py-2 text-slate-900">{studentList.find((s) => s.id === entry.student_id)?.first_name} {studentList.find((s) => s.id === entry.student_id)?.last_name}</td>
                    <td className="py-2 text-slate-600">{entry.attendance_date}</td>
                    <td className="py-2">
                      <select value={entry.status} onChange={(e) => handleStatusChange(i, e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs">
                        {ATTENDANCE_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex justify-end">
            <button onClick={handleSubmitAttendance} disabled={markAttendance.isPending}
              className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              <CheckSquare size={14} /> {markAttendance.isPending ? "Saving..." : "Save Attendance"}
            </button>
          </div>
        </div>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : records.length === 0 ? (
        <EmptyState icon={CheckSquare} title="No attendance records" description="Mark attendance from the attendance page" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Student</th>
                <th className="px-4 py-3 font-medium text-slate-600">Date</th>
                <th className="px-4 py-3 font-medium text-slate-600">Class</th>
                <th className="px-4 py-3 font-medium text-slate-600">Subject</th>
                <th className="px-4 py-3 font-medium text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{a.first_name} {a.last_name}</td>
                  <td className="px-4 py-3 text-slate-600">{a.attendance_date}</td>
                  <td className="px-4 py-3 text-slate-600">{a.class_name || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{a.subject_name || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${ATTENDANCE_COLORS[a.status] || "bg-slate-100 text-slate-600"}`}>
                      {a.status}
                    </span>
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
