import { usePerformanceAnalytics, useSubjectAnalysis } from "../../hooks/useAnalytics";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export default function AnalyticsPage() {
  const { data: perfData, isLoading: perfLoading } = usePerformanceAnalytics({});
  const { data: subjectData, isLoading: subjectLoading } = useSubjectAnalysis();

  const performance = perfData?.data || [];
  const subjects = subjectData?.data || [];

  return (
    <div>
      <PageHeader title="Analytics" description="Academic performance insights" />

      {perfLoading || subjectLoading ? <LoadingSpinner className="py-20" /> : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-slate-800">Performance by Subject</h3>
            {performance.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={performance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subject_name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="average" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyState icon={BarChart3} title="No performance data" />}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-slate-800">Subject Analysis</h3>
            {subjects.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={subjects} dataKey="student_count" nameKey="subject_name" cx="50%" cy="50%" outerRadius={100} label>
                    {subjects.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <EmptyState icon={BarChart3} title="No subject data" />}
          </div>
        </div>
      )}
    </div>
  );
}