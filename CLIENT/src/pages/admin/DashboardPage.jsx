import { Link } from "react-router";
import { useAdminStats } from "../../hooks/useDashboard";
import StatsCard from "../../components/charts/StatsCard";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { Users, GraduationCap, BookOpen, Library, ClipboardList, ArrowRight } from "lucide-react";

export default function DashboardPage() {
  const { data, isLoading } = useAdminStats();

  if (isLoading) return <LoadingSpinner className="py-20" />;

  const stats = data?.data?.stats || {};
  const recent = data?.data?.recentActivity || {};

  return (
    <div>
      <PageHeader title="Admin Dashboard" description="Overview of your school system" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatsCard title="Students" value={stats.students || 0} icon={Users} />
        <StatsCard title="Teachers" value={stats.teachers || 0} icon={GraduationCap} />
        <StatsCard title="Classes" value={stats.classes || 0} icon={BookOpen} />
        <StatsCard title="Subjects" value={stats.subjects || 0} icon={Library} />
        <StatsCard title="Assessments" value={stats.assessments || 0} icon={ClipboardList} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">Recent Students</h3>
            <Link to="/admin/students" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recent.students?.length > 0 ? (
            <ul className="space-y-2">
              {recent.students.map((s) => (
                <li key={s.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-700">{s.first_name} {s.last_name}</span>
                  <span className="text-xs text-slate-400">{s.admission_no}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No students yet</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">Recent Teachers</h3>
            <Link to="/admin/teachers" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recent.teachers?.length > 0 ? (
            <ul className="space-y-2">
              {recent.teachers.map((t) => (
                <li key={t.id} className="text-sm text-slate-700">
                  {t.first_name} {t.last_name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No teachers yet</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">Recent Assessments</h3>
            <Link to="/admin/assessments" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recent.assessments?.length > 0 ? (
            <ul className="space-y-2">
              {recent.assessments.map((a) => (
                <li key={a.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-700">{a.title}</span>
                  <span className="text-xs text-slate-400">{a.total_marks} marks</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No assessments yet</p>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">Quick Links</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { to: "/admin/students", label: "Students", color: "blue" },
            { to: "/admin/teachers", label: "Teachers", color: "emerald" },
            { to: "/admin/assessments", label: "Assessments", color: "purple" },
            { to: "/admin/analytics", label: "Analytics", color: "amber" },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-2 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors`}
            >
              <span className={`h-2 w-2 rounded-full bg-${link.color}-500`} />
              <span className="text-sm font-medium text-slate-700">{link.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}