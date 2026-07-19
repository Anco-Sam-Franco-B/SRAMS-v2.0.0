import { Link } from "react-router";
import { useStudentDashboard } from "../../hooks/useStudents";
import StatsCard from "../../components/charts/StatsCard";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { Award, CheckSquare, TrendingUp, Clock, FileText, BookOpen, ArrowRight } from "lucide-react";
import { formatNumber, formatPercent } from "../../lib/utils";

export default function StudentDashboard() {
  const { data, isLoading } = useStudentDashboard();

  if (isLoading) return <LoadingSpinner className="py-20" />;

  const student = data?.student;
  const stats = data?.stats || {};

  return (
    <div>
      <PageHeader
        title={`Welcome, ${student?.first_name || ""} ${student?.last_name || ""}`}
        description={`Class: ${student?.class_name || "N/A"} | Trade: ${student?.trade_name || "N/A"} | Admission: ${student?.admission_no || "N/A"}`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Average" value={`${formatNumber(stats.average)}%`} icon={Award} />
        <StatsCard title="Attendance" value={formatPercent(stats.attendance_pct)} icon={CheckSquare} />
        <StatsCard title="Position" value={stats.position ? `#${stats.position}` : "N/A"} icon={TrendingUp} />
        <StatsCard title="Class" value={student?.class_name || "N/A"} icon={BookOpen} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-800">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/student/marks" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <FileText size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">My Marks</p>
                <p className="text-xs text-slate-500">View scores</p>
              </div>
            </Link>
            <Link to="/student/attendance" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                <CheckSquare size={20} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Attendance</p>
                <p className="text-xs text-slate-500">View history</p>
              </div>
            </Link>
            <Link to="/student/report-card" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <Award size={20} className="text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Report Card</p>
                <p className="text-xs text-slate-500">View reports</p>
              </div>
            </Link>
            <Link to="/student/timetable" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-100">
                <Clock size={20} className="text-pink-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Timetable</p>
                <p className="text-xs text-slate-500">View schedule</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-800">Academic Information</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-sm text-slate-600">Student Name</span>
              <span className="text-sm font-medium text-slate-900">{student?.first_name} {student?.last_name}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-sm text-slate-600">Admission No</span>
              <span className="text-sm font-medium text-slate-900 font-mono">{student?.admission_no}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-sm text-slate-600">Class</span>
              <span className="text-sm font-medium text-slate-900">{student?.class_name || "N/A"}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-sm text-slate-600">Trade</span>
              <span className="text-sm font-medium text-slate-900">{student?.trade_name || "N/A"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}