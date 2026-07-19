import { useMemo } from "react";
import { useTimetable } from "../../hooks/useTimetable";
import { useStudentDashboard } from "../../hooks/useStudents";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { Clock, BookOpen, GraduationCap, MapPin, Sun, Moon } from "lucide-react";
import { DAYS_OF_WEEK } from "../../lib/constants";

function fmt12(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

function isMorning(t) { return !t || parseInt(t.split(":")[0], 10) < 12; }

const COLORS = ["bg-blue-100 text-blue-800 border-l-blue-500","bg-emerald-100 text-emerald-800 border-l-emerald-500","bg-amber-100 text-amber-800 border-l-amber-500","bg-purple-100 text-purple-800 border-l-purple-500","bg-rose-100 text-rose-800 border-l-rose-500","bg-cyan-100 text-cyan-800 border-l-cyan-500","bg-orange-100 text-orange-800 border-l-orange-500","bg-indigo-100 text-indigo-800 border-l-indigo-500"];

function subjColor(name) {
  if (!name) return COLORS[0];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return COLORS[Math.abs(h) % COLORS.length];
}

const BREAKS = { lunch: { start: "12:00", end: "13:00", label: "Lunch Break" }, short: { start: "10:00", end: "10:15", label: "Short Break" } };

function buildTimeline(dayEntries) {
  const items = dayEntries.map((e) => ({ ...e, _type: "class" }));
  items.push({ _type: "break", start_time: BREAKS.short.start, end_time: BREAKS.short.end, label: BREAKS.short.label, color: "bg-sky-50 border-l-sky-400 text-sky-700" });
  items.push({ _type: "break", start_time: BREAKS.lunch.start, end_time: BREAKS.lunch.end, label: BREAKS.lunch.label, color: "bg-amber-50 border-l-amber-400 text-amber-700" });
  items.sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));
  return { morning: items.filter((i) => isMorning(i.start_time)), afternoon: items.filter((i) => !isMorning(i.start_time)) };
}

export default function MyTimetablePage() {
  const { data: studentData } = useStudentDashboard();
  const classId = studentData?.student?.class_id;
  const { data, isLoading } = useTimetable(classId ? { class_id: classId } : undefined);
  const entries = data?.data || data || [];
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  const timeline = useMemo(() => {
    const g = {};
    DAYS_OF_WEEK.forEach((d) => { g[d] = { morning: [], afternoon: [] }; });
    entries.forEach((e) => { if (g[e.day_of_week]) g[e.day_of_week]._raw = [...(g[e.day_of_week]._raw || []), e]; });
    Object.keys(g).forEach((d) => { if (g[d]._raw) { const t = buildTimeline(g[d]._raw); g[d] = t; } });
    return g;
  }, [entries]);

  const uniqueSubjects = [...new Set(entries.map((e) => e.subject_name).filter(Boolean))];
  const uniqueTeachers = [...new Set(entries.map((e) => e.teacher_name).filter(Boolean))];
  const uniqueRooms = [...new Set(entries.map((e) => e.classroom_name).filter(Boolean))];

  const renderBlock = (item, key) => {
    if (item._type === "break") {
      return (
        <div key={key} className={`rounded-lg border-l-4 border-dashed ${item.color} p-2 opacity-80`}>
          <p className="text-[10px] font-mono opacity-70">{fmt12(item.start_time)} - {fmt12(item.end_time)}</p>
          <p className="text-[11px] font-semibold">{item.label === "Lunch Break" ? "🍽️" : "☕"} {item.label}</p>
        </div>
      );
    }
    const color = subjColor(item.subject_name);
    return (
      <div key={key} className={`rounded-lg border-l-4 ${color} p-2 transition-all hover:shadow-sm`}>
        <p className="text-[10px] font-mono text-slate-500 mb-0.5">{fmt12(item.start_time?.slice(0, 5))} - {fmt12(item.end_time?.slice(0, 5))}</p>
        <p className="text-xs font-bold leading-tight truncate">{item.subject_name}</p>
        <p className="text-[10px] text-slate-500 truncate mt-0.5">{item.teacher_name}</p>
        {item.classroom_name && <p className="text-[10px] text-slate-400 truncate">{item.classroom_name}</p>}
      </div>
    );
  };

  return (
    <div>
      <PageHeader title="My Timetable" description={`${studentData?.student?.class_name || "Class"} • ${studentData?.student?.trade_name || ""} • ${entries.length} classes/week`} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100"><BookOpen size={20} className="text-blue-600" /></div><div><p className="text-2xl font-bold text-slate-900">{entries.length}</p><p className="text-xs text-slate-500">Weekly Classes</p></div></div></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100"><BookOpen size={20} className="text-emerald-600" /></div><div><p className="text-2xl font-bold text-slate-900">{uniqueSubjects.length}</p><p className="text-xs text-slate-500">Subjects</p></div></div></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100"><GraduationCap size={20} className="text-amber-600" /></div><div><p className="text-2xl font-bold text-slate-900">{uniqueTeachers.length}</p><p className="text-xs text-slate-500">Teachers</p></div></div></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100"><MapPin size={20} className="text-purple-600" /></div><div><p className="text-2xl font-bold text-slate-900">{uniqueRooms.length}</p><p className="text-xs text-slate-500">Rooms</p></div></div></div>
      </div>

      {isLoading ? <LoadingSpinner className="py-20" /> : entries.length === 0 ? (
        <EmptyState icon={Clock} title="No timetable" description="Your class timetable will appear here" />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
          <div className="grid grid-cols-7 divide-x divide-slate-100 min-w-[900px]">
            {DAYS_OF_WEEK.map((day) => {
              const isToday = day === today;
              const dayData = timeline[day] || { morning: [], afternoon: [] };
              const morningItems = dayData.morning || [];
              const afternoonItems = dayData.afternoon || [];
              return (
                <div key={day} className="min-h-[350px]">
                  <div className={`sticky top-0 z-10 border-b px-3 py-2.5 text-center ${isToday ? "bg-blue-600 border-blue-600" : "bg-slate-50 border-slate-200"}`}>
                    <p className={`text-xs font-bold uppercase tracking-wider ${isToday ? "text-white" : "text-slate-500"}`}>{day.slice(0, 3)}</p>
                    {isToday && <p className="text-[10px] text-blue-200 mt-0.5">Today</p>}
                  </div>
                  <div className="p-1.5 space-y-1.5">
                    {/* Morning */}
                    {morningItems.length > 0 && (
                      <>
                        <div className="flex items-center gap-1.5 px-1 pt-1">
                          <Sun size={10} className="text-amber-500" />
                          <span className="text-[9px] font-semibold uppercase tracking-wider text-amber-600">Morning</span>
                          <span className="text-[9px] text-slate-400">
                            {fmt12(morningItems[0]?.start_time)} - {fmt12(morningItems[morningItems.length - 1]?.end_time)}
                          </span>
                        </div>
                        {morningItems.map((item, i) => renderBlock(item, `m-${i}`))}
                      </>
                    )}
                    {/* Afternoon */}
                    {afternoonItems.length > 0 && (
                      <>
                        <div className="flex items-center gap-1.5 px-1 pt-2 border-t border-dashed border-slate-200 mt-2">
                          <Moon size={10} className="text-indigo-400" />
                          <span className="text-[9px] font-semibold uppercase tracking-wider text-indigo-500">Afternoon</span>
                          <span className="text-[9px] text-slate-400">
                            {fmt12(afternoonItems[0]?.start_time)} - {fmt12(afternoonItems[afternoonItems.length - 1]?.end_time)}
                          </span>
                        </div>
                        {afternoonItems.map((item, i) => renderBlock(item, `a-${i}`))}
                      </>
                    )}
                    {morningItems.length === 0 && afternoonItems.length === 0 && (
                      <div className="flex items-center justify-center h-20 text-xs text-slate-300">—</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
