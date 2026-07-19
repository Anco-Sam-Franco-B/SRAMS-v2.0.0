import { useState } from "react";
import { useReportCards, useGenerateReportCards, usePublishReportCards } from "../../hooks/useReportCards";
import { useTrades } from "../../hooks/useTrades";
import { useTerms } from "../../hooks/useTerms";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { Award, Play, Send, X } from "lucide-react";
import { getGradeColor } from "../../lib/utils";

export default function ReportCardsPage() {
  const [filters, setFilters] = useState({ trade_id: "", term_id: "" });
  const { data, isLoading } = useReportCards(filters.trade_id ? filters : undefined);
  const { data: trades } = useTrades();
  const { data: terms } = useTerms();
  const generateCards = useGenerateReportCards();
  const publishCards = usePublishReportCards();

  const [showGenerate, setShowGenerate] = useState(false);
  const [generateForm, setGenerateForm] = useState({ trade_id: "", term_id: "" });

  const cards = data?.data || data || [];
  const tradeList = trades?.data || [];
  const termList = terms?.data || [];

  const handleGenerate = async () => {
    if (!generateForm.trade_id || !generateForm.term_id) return;
    await generateCards.mutateAsync(generateForm);
    setShowGenerate(false);
    setGenerateForm({ trade_id: "", term_id: "" });
  };

  const handlePublish = async (tradeId, termId) => {
    await publishCards.mutateAsync({ trade_id: tradeId, term_id: termId });
  };

  return (
    <div>
      <PageHeader title="Report Cards" description="Generate, view and publish report cards"
        action={
          <div className="flex gap-2">
            <button onClick={() => setShowGenerate(!showGenerate)}
              className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
              <Play size={16} /> Generate
            </button>
          </div>
        } />

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <select value={filters.trade_id} onChange={(e) => setFilters({ ...filters, trade_id: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All Trades</option>
          {tradeList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select value={filters.term_id} onChange={(e) => setFilters({ ...filters, term_id: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All Terms</option>
          {termList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>

      {/* Generate Form */}
      {showGenerate && (
        <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">Generate Report Cards</h3>
            <button onClick={() => setShowGenerate(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Trade</label>
              <select value={generateForm.trade_id} onChange={(e) => setGenerateForm({ ...generateForm, trade_id: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="">Select Trade</option>
                {tradeList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Term</label>
              <select value={generateForm.term_id} onChange={(e) => setGenerateForm({ ...generateForm, term_id: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="">Select Term</option>
                {termList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <button onClick={handleGenerate} disabled={generateCards.isPending || !generateForm.trade_id || !generateForm.term_id}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {generateCards.isPending ? "Generating..." : "Generate"}
            </button>
          </div>
        </div>
      )}

      {isLoading ? <LoadingSpinner className="py-20" /> : cards.length === 0 ? (
        <EmptyState icon={Award} title="No report cards" description="Generate report cards first" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Student</th>
                <th className="px-4 py-3 font-medium text-slate-600">Admission No</th>
                <th className="px-4 py-3 font-medium text-slate-600">Average</th>
                <th className="px-4 py-3 font-medium text-slate-600">Grade</th>
                <th className="px-4 py-3 font-medium text-slate-600">Position</th>
                <th className="px-4 py-3 font-medium text-slate-600">Division</th>
                <th className="px-4 py-3 font-medium text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cards.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{c.first_name} {c.last_name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{c.admission_no}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{c.average}%</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getGradeColor(c.grade)}`}>
                      {c.grade || "-"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">#{c.position || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.division || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${c.published ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {c.published ? "Published" : "Draft"}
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
