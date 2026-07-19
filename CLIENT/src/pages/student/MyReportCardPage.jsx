import { useState } from "react";
import { useReportCards, useReportCard } from "../../hooks/useReportCards";
import useAuthStore from "../../stores/authStore";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { Award, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import api from "../../api/axios";

export default function MyReportCardPage() {
  const user = useAuthStore((s) => s.user);
  const { data: cardsData, isLoading } = useReportCards({ student_id: user?.studentId });
  const cards = cardsData?.data || cardsData || [];
  const [selectedId, setSelectedId] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const { data: detail, isLoading: detailLoading } = useReportCard(selectedId);

  const summary = detail?.data?.summary;
  const subjectMarks = detail?.data?.subjectMarks;
  const attendance = detail?.data?.attendance;

  const handleDownloadPDF = async () => {
    if (!selectedId) return;

    setDownloading(true);
    try {
      const response = await api.get(`/report-cards/${selectedId}/generate-pdf`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report_card_${selectedId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Report card downloaded successfully");
    } catch (error) {
      toast.error("Failed to download report card");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div>
      <PageHeader title="My Report Card" description="View your academic report cards" />

      {isLoading ? <LoadingSpinner className="py-20" /> : cards.length === 0 ? (
        <EmptyState icon={Award} title="No report cards" description="Report cards will appear once published" />
      ) : (
        <div className="space-y-6">
          {/* Term selector */}
          <div className="flex flex-wrap gap-2">
            {cards.map((c) => (
              <button key={c.id} onClick={() => setSelectedId(c.id)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  selectedId === c.id
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}>
                {c.term_name || "Term"} {c.published ? "" : "(Draft)"}
              </button>
            ))}
          </div>

          {selectedId && (
            detailLoading ? <LoadingSpinner className="py-10" /> : summary ? (
              <div className="space-y-6">
                {/* Summary cards */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Average</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{summary.average}%</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Grade</p>
                    <p className="mt-1 text-2xl font-bold text-blue-600">{summary.grade || "-"}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Position</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">#{summary.position || "-"}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Division</p>
                    <p className="mt-1 text-lg font-bold text-slate-900">{summary.division || "-"}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
                    <p className="text-xs text-slate-500">GPA</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{summary.gpa || "-"}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Attendance</p>
                    <p className="mt-1 text-2xl font-bold text-emerald-600">{attendance?.percentage || 0}%</p>
                  </div>
                </div>

                {/* Download Button */}
                <div className="flex justify-end">
                  <button
                    onClick={handleDownloadPDF}
                    disabled={downloading}
                    className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {downloading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download size={16} />
                        Download PDF
                      </>
                    )}
                  </button>
                </div>

                {/* Subject marks table */}
                {subjectMarks && Object.keys(subjectMarks).length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold text-slate-800">Subject Performance</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200">
                          <tr>
                            <th className="pb-2 font-medium text-slate-600">Subject</th>
                            <th className="pb-2 font-medium text-slate-600 text-right">Score</th>
                            <th className="pb-2 font-medium text-slate-600 text-right">Possible</th>
                            <th className="pb-2 font-medium text-slate-600 text-right">%</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {Object.entries(subjectMarks).map(([name, data]) => (
                            <tr key={name} className="hover:bg-slate-50">
                              <td className="py-3 font-medium text-slate-900">{name}</td>
                              <td className="py-3 text-right text-slate-600">{data.total}</td>
                              <td className="py-3 text-right text-slate-600">{data.totalPossible}</td>
                              <td className="py-3 text-right font-medium text-blue-600">
                                {data.totalPossible > 0 ? `${((data.total / data.totalPossible) * 100).toFixed(1)}%` : "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Comments */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-2 text-sm font-semibold text-slate-800">Teacher Comment</h3>
                    <p className="text-sm text-slate-600">{summary.teacher_comment || "No comment"}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-2 text-sm font-semibold text-slate-800">Head Teacher Comment</h3>
                    <p className="text-sm text-slate-600">{summary.head_teacher_comment || "No comment"}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Select a term to view your report card</p>
            )
          )}
        </div>
      )}
    </div>
  );
}
