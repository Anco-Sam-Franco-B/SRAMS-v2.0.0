import { Link } from "react-router";
import { useTeacherStats } from "../../hooks/useDashboard";
import { useTeacherProfile, useTeacherAssignments } from "../../hooks/useTeachers";
import StatsCard from "../../components/charts/StatsCard";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { BookOpen, Users, AlertCircle, Clock, FileText, CheckSquare, ArrowRight } from "lucide-react";

export default function TeacherDashboard() {
  const { data: statsData, isLoading: statsLoading } = useTeacherStats();
  const { data: profileData } = useTeacherProfile();
  const { data: assignmentsData } = useTeacherAssignments(profileData?.data?.id);

  if (statsLoading) return <LoadingSpinner className="py-20" />;

  const stats = statsData?.data?.stats || {};
  const assignments = assignmentsData?.data || [];

  return (
    <div>
      <PageHeader
        title={`Welcome, ${profileData?.data?.first_name || "Teacher"}`}
        description="Your teaching overview"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="My Subjects" value={stats.subjects || 0} icon={BookOpen} />
        <StatsCard title="My Students" value={stats.students || 0} icon={Users} />
        <StatsCard title="My Classes" value={stats.classes || 0} icon={BookOpen} />
        <StatsCard title="Pending Attendance" value={stats.pendingAttendance || 0} icon={AlertCircle} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-800">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/teacher/marks" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <FileText size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Enter Marks</p>
                <p className="text-xs text-slate-500">Grade assessments</p>
              </div>
            </Link>
            <Link to="/teacher/attendance" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                <CheckSquare size={20} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Attendance</p>
                <p className="text-xs text-slate-500">Mark attendance</p>
              </div>
            </Link>
            <Link to="/teacher/assessments" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <BookOpen size={20} className="text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Assessments</p>
                <p className="text-xs text-slate-500">Create & manage</p>
              </div>
            </Link>
            <Link to="/teacher/report-cards" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-100">
                <FileText size={20} className="text-pink-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Report Cards</p>
                <p className="text-xs text-slate-500">View reports</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">My Assignments</h3>
            <Link to="/teacher/assignments" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {assignments.length > 0 ? (
            <ul className="space-y-2">
              {assignments.slice(0, 4).map((a) => (
                <li key={a.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-700">{a.subject_name || "Subject"}</span>
                  <span className="text-xs text-slate-400">{a.class_name || "Class"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No assignments yet</p>
          )}
        </div>
      </div>
    </div>
  );
}