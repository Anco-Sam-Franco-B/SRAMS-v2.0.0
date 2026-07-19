import { useState, useMemo } from "react";
import { useTimetable, useCreateTimetableEntry, useUpdateTimetableEntry, useDeleteTimetableEntry } from "../../hooks/useTimetable";
import { useClasses } from "../../hooks/useClasses";
import { useSubjects } from "../../hooks/useSubjects";
import { useTeachers } from "../../hooks/useTeachers";
import { useClassrooms } from "../../hooks/useClassrooms";
import { useAcademicYears } from "../../hooks/useAcademicYears";
import { useTerms } from "../../hooks/useTerms";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { Clock, Plus, Trash2, Edit2, X, AlertTriangle, Filter, Coffee, Sun, Moon } from "lucide-react";
import { DAYS_OF_WEEK } from "../../lib/constants";

function fmt12(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

function isMorning(t) {
  if (!t) return true;
  const h = parseInt(t.split(":")[0], 10);
  return h < 12;
}

const COLORS = ["bg-blue-100 text-blue-800 border-l-blue-500","bg-emerald-100 text-emerald-800 border-l-emerald-500","bg-amber-100 text-amber-800 border-l-amber-500","bg-purple-100 text-purple-800 border-l-purple-500","bg-rose-100 text-rose-800 border-l-rose-500","bg-cyan-100 text-cyan-800 border-l-cyan-500","bg-orange-100 text-orange-800 border-l-orange-500","bg-indigo-100 text-indigo-800 border-l-indigo-500"];

function subjColor(name) {
  if (!name) return COLORS[0];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return COLORS[Math.abs(h) % COLORS.length];
}

const DEFAULT_BREAKS = { lunch: { start: "12:00", end: "13:00", label: "Lunch Break" }, short: { start: "10:00", end: "10:15", label: "Short Break" } };

function buildTimeline(dayEntries, breaks) {
  const items = dayEntries.map((e) => ({ ...e, _type: "class" }));
  items.push({ _type: "break", start_time: breaks.short.start, end_time: breaks.short.end, label: breaks.short.label, color: "bg-sky-50 border-l-sky-400 text-sky-700" });
  items.push({ _type: "break", start_time: breaks.lunch.start, end_time: breaks.lunch.end, label: breaks.lunch.label, color: "bg-amber-50 border-l-amber-400 text-amber-700" });
  items.sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));
  const morning = items.filter((i) => isMorning(i.start_time));
  const afternoon = items.filter((i) => !isMorning(i.start_time));
  return { morning, afternoon, all: [...morning, ...afternoon] };
}

export default function TimetablePage() {
  const [viewMode, setViewMode] = useState("grid");
  const [classFilter, setClassFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showBreakConfig, setShowBreakConfig] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  const { data, isLoading } = useTimetable(classFilter ? { class_id: classFilter } : undefined);
  const { data: classes } = useClasses();
  const { data: subjects } = useSubjects();
  const { data: teachers } = useTeachers();
  const { data: classrooms } = useClassrooms();
  const { data: years } = useAcademicYears();
  const { data: terms } = useTerms();
  const createEntry = useCreateTimetableEntry();
  const updateEntry = useUpdateTimetableEntry();
  const deleteEntry = useDeleteTimetableEntry();

  const [breaks, setBreaks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("srams_breaks") || "null") || DEFAULT_BREAKS; }
    catch { return DEFAULT_BREAKS; }
  });

  const [form, setForm] = useState({ class_id: "", subject_id: "", teacher_id: "", classroom_id: "", academic_year_id: "", term_id: "", day_of_week: "Monday", start_time: "08:00", end_time: "09:00" });
  const [error, setError] = useState("");

  const entries = data?.data || data || [];
  const classList = classes?.data || [];
  const subjectList = subjects?.data || [];
  const teacherList = teachers?.data || [];
  const classroomList = classrooms?.data || [];
  const yearList = years?.data || [];
  const termList = terms?.data || [];

  const groupedByDay = useMemo(() => {
    const g = {};
    DAYS_OF_WEEK.forEach((d) => { g[d] = { morning: [], afternoon: [], all: [] }; });
    entries.forEach((e) => {
      if (!g[e.day_of_week]) return;
      g[e.day_of_week]._raw = [...(g[e.day_of_week]._raw || []), e];
    });
    Object.keys(g).forEach((d) => {
      if (g[d]._raw) {
        const t = buildTimeline(g[d]._raw, breaks);
        g[d] = t;
      }
    });
    return g;
  }, [entries, breaks]);

  const groupedByClass = useMemo(() => {
    const grouped = {};
    entries.forEach((e) => {
      const cn = e.class_name || "Unassigned";
      if (!grouped[cn]) grouped[cn] = {};
      if (!grouped[cn][e.day_of_week]) grouped[cn][e.day_of_week] = [];
      grouped[cn][e.day_of_week].push(e);
    });
    Object.keys(grouped).forEach((cls) => {
      Object.keys(grouped[cls]).forEach((day) => {
        grouped[cls][day].sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));
      });
    });
    return grouped;
  }, [entries]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingEntry) await updateEntry.mutateAsync({ id: editingEntry.id, data: form });
      else await createEntry.mutateAsync(form);
      resetForm();
    } catch (err) { setError(err.response?.data?.error || "Failed to save"); }
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setForm({ class_id: entry.class_id || "", subject_id: entry.subject_id || "", teacher_id: entry.teacher_id || "", classroom_id: entry.classroom_id || "", academic_year_id: entry.academic_year_id || "", term_id: entry.term_id || "", day_of_week: entry.day_of_week || "Monday", start_time: entry.start_time?.slice(0, 5) || "08:00", end_time: entry.end_time?.slice(0, 5) || "09:00" });
    setShowForm(true);
  };

  const resetForm = () => { setForm({ class_id: "", subject_id: "", teacher_id: "", classroom_id: "", academic_year_id: "", term_id: "", day_of_week: "Monday", start_time: "08:00", end_time: "09:00" }); setEditingEntry(null); setShowForm(false); setError(""); };
  const saveBreaks = () => { localStorage.setItem("srams_breaks", JSON.stringify(breaks)); setShowBreakConfig(false); };
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  const renderClassBlock = (item, onClick) => {
    const color = subjColor(item.subject_name);
    return (
      <div key={item.id} onClick={onClick}
        className={`group relative rounded-lg border-l-4 ${color} p-2 transition-all hover:shadow-md cursor-pointer`}>
        <p className="text-[10px] font-mono opacity-70 mb-0.5">
          {fmt12(item.start_time?.slice(0, 5))} - {fmt12(item.end_time?.slice(0, 5))}
          <span className="ml-1 text-[9px] opacity-50">({item.start_time?.slice(0, 5)}-{item.end_time?.slice(0, 5)})</span>
        </p>
        <p className="text-xs font-bold leading-tight truncate">{item.subject_name}</p>
        <p className="text-[10px] opacity-70 truncate">{item.class_name} • {item.teacher_name}</p>
        {item.classroom_name && <p className="text-[10px] opacity-60 truncate">{item.classroom_name}</p>}
        <button onClick={(ev) => { ev.stopPropagation(); deleteEntry.mutateAsync(item.id); }}
          className="absolute top-1 right-1 rounded p-0.5 opacity-0 group-hover:opacity-100 bg-white/80 text-slate-400 hover:text-red-600 transition-opacity"><Trash2 size={12} /></button>
      </div>
    );
  };

  const renderBreakBlock = (item, idx) => (
    <div key={`break-${idx}`} className={`rounded-lg border-l-4 border-dashed ${item.color} p-2 opacity-80`}>
      <p className="text-[10px] font-mono opacity-70">{fmt12(item.start_time)} - {fmt12(item.end_time)}</p>
      <p className="text-[11px] font-semibold">{item.label === "Lunch Break" ? "🍽️" : "☕"} {item.label}</p>
    </div>
  );

  return (
    <div>
      <PageHeader title="Timetable" description="Morning & afternoon schedule with lunch & break times" action={
        <div className="flex gap-2">
          <button onClick={() => setShowBreakConfig(!showBreakConfig)} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Coffee size={16} /> Breaks</button>
          <div className="flex rounded-lg border border-slate-200 bg-white">
            {[{ id: "grid", l: "Week" }, { id: "class", l: "By Class" }, { id: "list", l: "List" }].map((v, i) => (
              <button key={v.id} onClick={() => setViewMode(v.id)} className={`px-3 py-1.5 text-sm font-medium ${i === 0 ? "rounded-l-lg" : ""} ${i === 2 ? "rounded-r-lg" : ""} ${viewMode === v.id ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}>{v.l}</button>
            ))}
          </div>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"><Plus size={16} /> Add</button>
        </div>
      } />

      {showBreakConfig && (
        <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3"><h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2"><Coffee size={16} /> Break & Lunch Settings</h3><button onClick={() => setShowBreakConfig(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-xs font-semibold text-amber-800 mb-2">🍽️ Lunch Break</p>
              <div className="flex items-center gap-2"><input type="time" value={breaks.lunch.start} onChange={(e) => setBreaks({ ...breaks, lunch: { ...breaks.lunch, start: e.target.value } })} className="rounded border border-amber-300 px-2 py-1.5 text-sm" /><span className="text-xs text-amber-600">to</span><input type="time" value={breaks.lunch.end} onChange={(e) => setBreaks({ ...breaks, lunch: { ...breaks.lunch, end: e.target.value } })} className="rounded border border-amber-300 px-2 py-1.5 text-sm" /></div>
            </div>
            <div className="rounded-lg border border-sky-200 bg-sky-50 p-3">
              <p className="text-xs font-semibold text-sky-800 mb-2">☕ Short Break</p>
              <div className="flex items-center gap-2"><input type="time" value={breaks.short.start} onChange={(e) => setBreaks({ ...breaks, short: { ...breaks.short, start: e.target.value } })} className="rounded border border-sky-300 px-2 py-1.5 text-sm" /><span className="text-xs text-sky-600">to</span><input type="time" value={breaks.short.end} onChange={(e) => setBreaks({ ...breaks, short: { ...breaks.short, end: e.target.value } })} className="rounded border border-sky-300 px-2 py-1.5 text-sm" /></div>
            </div>
          </div>
          <div className="mt-3 flex justify-end"><button onClick={saveBreaks} className="rounded-lg bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800">Save</button></div>
        </div>
      )}

      <div className="mb-4 flex items-center gap-3">
        <Filter size={16} className="text-slate-400" />
        <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"><option value="">All Classes</option>{classList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <span className="text-xs text-slate-400">{entries.length} entries</span>
      </div>

      {/* Slide-out Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={resetForm} />
          <div className="relative w-full max-w-lg bg-white shadow-2xl overflow-y-auto animate-slide-in">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h3 className="text-lg font-semibold text-slate-900">{editingEntry ? "Edit Entry" : "New Entry"}</h3>
              <button onClick={resetForm} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {error && <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600 flex items-center gap-2"><AlertTriangle size={16} /> {error}</div>}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Class *</label><select value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"><option value="">Select class</option>{classList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Subject *</label><select value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"><option value="">Select subject</option>{subjectList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Teacher *</label><select value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"><option value="">Select teacher</option>{teacherList.map((t) => <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Classroom</label><select value={form.classroom_id} onChange={(e) => setForm({ ...form, classroom_id: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"><option value="">Select classroom</option>{classroomList.map((cr) => <option key={cr.id} value={cr.id}>{cr.name}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Academic Year *</label><select value={form.academic_year_id} onChange={(e) => setForm({ ...form, academic_year_id: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"><option value="">Select year</option>{yearList.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Term *</label><select value={form.term_id} onChange={(e) => setForm({ ...form, term_id: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"><option value="">Select term</option>{termList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
              </div>
              <div className="border-t border-slate-200 pt-5"><h4 className="text-sm font-medium text-slate-700 mb-3">Schedule</h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Day *</label><select value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">{DAYS_OF_WEEK.map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Start *</label><input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1.5">End *</label><input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" /></div>
                </div>
              </div>
              {form.subject_id && form.teacher_id && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-medium text-slate-500 mb-2">Preview</p>
                  <div className={`rounded-lg border-l-4 p-3 ${subjColor(subjectList.find((s) => s.id === form.subject_id)?.name)}`}>
                    <p className="text-xs font-mono opacity-70">{fmt12(form.start_time)} - {fmt12(form.end_time)}</p>
                    <p className="text-sm font-bold mt-1">{subjectList.find((s) => s.id === form.subject_id)?.name}</p>
                    <p className="text-xs opacity-75">{teacherList.find((t) => t.id === form.teacher_id)?.first_name} {teacherList.find((t) => t.id === form.teacher_id)?.last_name}</p>
                  </div>
                </div>
              )}
              <div className="flex gap-3 border-t border-slate-200 pt-5">
                <button type="button" onClick={resetForm} className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={createEntry.isPending || updateEntry.isPending} className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">{editingEntry ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? <LoadingSpinner className="py-20" /> : entries.length === 0 ? (
        <EmptyState icon={Clock} title="No timetable entries" description="Click 'Add' to create your first slot" />
      ) : viewMode === "grid" ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
          <div className="grid grid-cols-7 divide-x divide-slate-100 min-w-[900px]">
            {DAYS_OF_WEEK.map((day) => (
              <div key={day} className="min-h-[420px]">
                <div className={`sticky top-0 z-10 border-b px-3 py-2.5 text-center ${day === today ? "bg-blue-600 border-blue-600" : "bg-slate-50 border-slate-200"}`}>
                  <p className={`text-xs font-bold uppercase tracking-wider ${day === today ? "text-white" : "text-slate-500"}`}>{day.slice(0, 3)}</p>
                  {day === today && <p className="text-[10px] text-blue-200 mt-0.5">Today</p>}
                </div>
                <div className="p-1.5 space-y-1.5">
                  {/* Morning Section */}
                  {groupedByDay[day]?.morning?.length > 0 && (
                    <>
                      <div className="flex items-center gap-1.5 px-1 pt-1">
                        <Sun size={10} className="text-amber-500" />
                        <span className="text-[9px] font-semibold uppercase tracking-wider text-amber-600">Morning</span>
                        <span className="text-[9px] text-slate-400">
                          {groupedByDay[day].morning[0]?.start_time?.slice(0, 5)} - {groupedByDay[day].morning[groupedByDay[day].morning.length - 1]?.end_time?.slice(0, 5)}
                        </span>
                      </div>
                      {groupedByDay[day].morning.map((item, i) =>
                        item._type === "break" ? renderBreakBlock(item, `m-${i}`) : renderClassBlock(item, () => handleEdit(item))
                      )}
                    </>
                  )}

                  {/* Afternoon Section */}
                  {groupedByDay[day]?.afternoon?.length > 0 && (
                    <>
                      <div className="flex items-center gap-1.5 px-1 pt-2 border-t border-dashed border-slate-200 mt-2">
                        <Moon size={10} className="text-indigo-400" />
                        <span className="text-[9px] font-semibold uppercase tracking-wider text-indigo-500">Afternoon</span>
                        <span className="text-[9px] text-slate-400">
                          {groupedByDay[day].afternoon[0]?.start_time?.slice(0, 5)} - {groupedByDay[day].afternoon[groupedByDay[day].afternoon.length - 1]?.end_time?.slice(0, 5)}
                        </span>
                      </div>
                      {groupedByDay[day].afternoon.map((item, i) =>
                        item._type === "break" ? renderBreakBlock(item, `a-${i}`) : renderClassBlock(item, () => handleEdit(item))
                      )}
                    </>
                  )}

                  {(!groupedByDay[day]?.morning?.length && !groupedByDay[day]?.afternoon?.length) && (
                    <div className="flex items-center justify-center h-20 text-xs text-slate-300">—</div>
                  )}

                  <button onClick={() => { setForm({ ...form, day_of_week: day }); setShowForm(true); }} className="w-full rounded-lg border border-dashed border-slate-200 p-2 text-xs text-slate-400 hover:border-blue-300 hover:text-blue-500 transition-colors">+ Add</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : viewMode === "class" ? (
        <div className="space-y-6">
          {Object.entries(groupedByClass).map(([className, days]) => (
            <div key={className} className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white px-5 py-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">{className}</h3>
                <span className="text-xs text-slate-400">{Object.values(days).flat().length} classes/week</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead><tr className="border-b border-slate-100">
                    <th className="px-4 py-2.5 font-medium text-slate-500 text-xs uppercase">Day</th>
                    <th className="px-4 py-2.5 font-medium text-slate-500 text-xs uppercase">Time</th>
                    <th className="px-4 py-2.5 font-medium text-slate-500 text-xs uppercase">Subject</th>
                    <th className="px-4 py-2.5 font-medium text-slate-500 text-xs uppercase">Teacher</th>
                    <th className="px-4 py-2.5 font-medium text-slate-500 text-xs uppercase">Room</th>
                    <th className="px-4 py-2.5 font-medium text-slate-500 text-xs uppercase w-20">Actions</th>
                  </tr></thead>
                  <tbody className="divide-y divide-slate-50">
                    {DAYS_OF_WEEK.filter((d) => days[d]).flatMap((day) => {
                      const sorted = [...days[day]].sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));
                      const morningItems = sorted.filter((e) => isMorning(e.start_time));
                      const afternoonItems = sorted.filter((e) => !isMorning(e.start_time));
                      return [
                        morningItems.length > 0 && <tr key={`${day}-morning`} className="bg-amber-50/50"><td colSpan={6} className="px-4 py-1.5"><span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-amber-600"><Sun size={10} /> Morning {morningItems[0]?.start_time?.slice(0, 5)} - {morningItems[morningItems.length - 1]?.end_time?.slice(0, 5)}</span></td></tr>,
                        ...morningItems.map((e) => (
                          <tr key={e.id} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${subjColor(e.subject_name)}`}>{day.slice(0, 3)}</span></td>
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{fmt12(e.start_time?.slice(0, 5))} - {fmt12(e.end_time?.slice(0, 5))}</td>
                            <td className="px-4 py-2.5 font-medium text-slate-900">{e.subject_name || "-"}</td>
                            <td className="px-4 py-2.5 text-slate-600">{e.teacher_name || "-"}</td>
                            <td className="px-4 py-2.5 text-slate-500">{e.classroom_name || "-"}</td>
                            <td className="px-4 py-2.5"><div className="flex gap-1"><button onClick={() => handleEdit(e)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600"><Edit2 size={14} /></button><button onClick={() => deleteEntry.mutateAsync(e.id)} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button></div></td>
                          </tr>
                        )),
                        afternoonItems.length > 0 && <tr key={`${day}-afternoon`} className="bg-indigo-50/50"><td colSpan={6} className="px-4 py-1.5"><span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-indigo-500"><Moon size={10} /> Afternoon {afternoonItems[0]?.start_time?.slice(0, 5)} - {afternoonItems[afternoonItems.length - 1]?.end_time?.slice(0, 5)}</span></td></tr>,
                        ...afternoonItems.map((e) => (
                          <tr key={e.id} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${subjColor(e.subject_name)}`}>{day.slice(0, 3)}</span></td>
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{fmt12(e.start_time?.slice(0, 5))} - {fmt12(e.end_time?.slice(0, 5))}</td>
                            <td className="px-4 py-2.5 font-medium text-slate-900">{e.subject_name || "-"}</td>
                            <td className="px-4 py-2.5 text-slate-600">{e.teacher_name || "-"}</td>
                            <td className="px-4 py-2.5 text-slate-500">{e.classroom_name || "-"}</td>
                            <td className="px-4 py-2.5"><div className="flex gap-1"><button onClick={() => handleEdit(e)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600"><Edit2 size={14} /></button><button onClick={() => deleteEntry.mutateAsync(e.id)} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button></div></td>
                          </tr>
                        )),
                      ].filter(Boolean);
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50"><tr>
              <th className="px-4 py-3 font-medium text-slate-500 text-xs uppercase">Day</th>
              <th className="px-4 py-3 font-medium text-slate-500 text-xs uppercase">Time</th>
              <th className="px-4 py-3 font-medium text-slate-500 text-xs uppercase">Class</th>
              <th className="px-4 py-3 font-medium text-slate-500 text-xs uppercase">Subject</th>
              <th className="px-4 py-3 font-medium text-slate-500 text-xs uppercase">Teacher</th>
              <th className="px-4 py-3 font-medium text-slate-500 text-xs uppercase">Room</th>
              <th className="px-4 py-3 font-medium text-slate-500 text-xs uppercase">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {entries.sort((a, b) => (a.day_of_week || "").localeCompare(b.day_of_week || "") || (a.start_time || "").localeCompare(b.start_time || "")).map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${subjColor(e.subject_name)}`}>{e.day_of_week?.slice(0, 3)}</span></td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{fmt12(e.start_time?.slice(0, 5))} - {fmt12(e.end_time?.slice(0, 5))}</td>
                  <td className="px-4 py-3 text-slate-600">{e.class_name || "-"}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{e.subject_name || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{e.teacher_name || "-"}</td>
                  <td className="px-4 py-3 text-slate-500">{e.classroom_name || "-"}</td>
                  <td className="px-4 py-3"><div className="flex gap-1"><button onClick={() => handleEdit(e)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600"><Edit2 size={14} /></button><button onClick={() => deleteEntry.mutateAsync(e.id)} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
