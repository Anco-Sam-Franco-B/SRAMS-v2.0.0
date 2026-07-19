import { useStudentMarks } from "../../hooks/useMarks";
import useAuthStore from "../../stores/authStore";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { FileText } from "lucide-react";

export default function MyMarksPage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading } = useStudentMarks(user?.studentId);
  const marks = data?.data || data || [];

  // Group marks by subject
  const grouped = marks.reduce((acc, m) => {
    const subject = m.subject_name || "Unknown";
    if (!acc[subject]) acc[subject] = [];
    acc[subject].push(m);
    return acc;
  }, {});

  return (
    <div>
      <PageHeader title="My Marks" description="View your assessment marks" />

      {isLoading ? <LoadingSpinner className="py-20" /> : marks.length === 0 ? (
        <EmptyState icon={FileText} title="No marks yet" description="Your marks will appear once assessed" />
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([subject, subjectMarks]) => (
            <div key={subject} className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-800">{subject}</h3>
              </div>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="px-4 py-2 font-medium text-slate-600">Assessment</th>
                    <th className="px-4 py-2 font-medium text-slate-600 text-right">Score</th>
                    <th className="px-4 py-2 font-medium text-slate-600 text-right">Total</th>
                    <th className="px-4 py-2 font-medium text-slate-600 text-right">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {subjectMarks.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2 text-slate-900">{m.assessment_title || "-"}</td>
                      <td className="px-4 py-2 text-right font-medium text-slate-900">{m.marks}</td>
                      <td className="px-4 py-2 text-right text-slate-600">{m.total_marks}</td>
                      <td className="px-4 py-2 text-right font-medium text-primary">
                        {m.total_marks ? `${((m.marks / m.total_marks) * 100).toFixed(1)}%` : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-slate-200 bg-slate-50">
                  <tr>
                    <td className="px-4 py-2 font-semibold text-slate-800">Total</td>
                    <td className="px-4 py-2 text-right font-bold text-slate-900">
                      {subjectMarks.reduce((sum, m) => sum + Number(m.marks), 0)}
                    </td>
                    <td className="px-4 py-2 text-right text-slate-600">
                      {subjectMarks.reduce((sum, m) => sum + Number(m.total_marks), 0)}
                    </td>
                    <td className="px-4 py-2 text-right font-bold text-primary">
                      {(() => {
                        const total = subjectMarks.reduce((sum, m) => sum + Number(m.marks), 0);
                        const possible = subjectMarks.reduce((sum, m) => sum + Number(m.total_marks), 0);
                        return possible > 0 ? `${((total / possible) * 100).toFixed(1)}%` : "-";
                      })()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
