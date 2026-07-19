import { useStudentAttendance } from "../../hooks/useAttendance";
import useAuthStore from "../../stores/authStore";
import StatsCard from "../../components/charts/StatsCard";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { CheckSquare, XCircle, Clock, AlertTriangle } from "lucide-react";
import { ATTENDANCE_COLORS } from "../../lib/constants";

export default function MyAttendancePage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading } = useStudentAttendance(user?.studentId);
  const records = data?.data || data || [];

  const present = records.filter((r) => r.status === "PRESENT").length;
  const absent = records.filter((r) => r.status === "ABSENT").length;
  const late = records.filter((r) => r.status === "LATE").length;
  const excused = records.filter((r) => r.status === "EXCUSED").length;
  const total = records.length;
  const pct = total > 0 ? ((present / total) * 100).toFixed(1) : 0;

  return (
    <div>
      <PageHeader title="My Attendance" description="Track your attendance record" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatsCard title="Attendance Rate" value={`${pct}%`} icon={CheckSquare} />
        <StatsCard title="Present" value={present} icon={CheckSquare} />
        <StatsCard title="Absent" value={absent} icon={XCircle} />
        <StatsCard title="Late" value={late} icon={Clock} />
      </div>

      {isLoading ? <LoadingSpinner className="py-20" /> : records.length === 0 ? (
        <EmptyState icon={CheckSquare} title="No attendance records" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Date</th>
                <th className="px-4 py-3 font-medium text-slate-600">Subject</th>
                <th className="px-4 py-3 font-medium text-slate-600">Class</th>
                <th className="px-4 py-3 font-medium text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-900">{a.attendance_date}</td>
                  <td className="px-4 py-3 text-slate-600">{a.subject_name || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{a.class_name || "-"}</td>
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
