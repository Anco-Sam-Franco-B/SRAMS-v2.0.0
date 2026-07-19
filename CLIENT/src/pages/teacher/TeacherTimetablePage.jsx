import { useMemo } from "react";
import { useTimetable } from "../../hooks/useTimetable";
import { useTeacherProfile } from "../../hooks/useTeachers";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { Clock, BookOpen, Users, MapPin, Sun, Moon } from "lucide-react";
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

export default function TeacherTimetablePage() {
  const { data: profile } = useTeacherProfile();
  const teacherId = profile?.data?.id;
  const { data, isLoading } = useTimetable(teacherId ? { teacher_id: teacherId } : undefined);
  const entries = data?.data || data || [];
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  const groupedByClass = useMemo(() => {
    const grouped = {};
    entries.forEach((e) => {
      const cn = e.class_name || "Unknown Class";
      if (!grouped[cn]) grouped[cn] = {};
      if (!grouped[cn][e.day_of_week]) grouped[cn][e.day_of_week] = [];
      grouped[cn][e.day_of_week].push(e);
    });
    Object.keys(grouped).forEach((cls) => {
      Object.keys(grouped[cls]).forEach((day) => {
        const t = buildTimeline(grouped[cls][day]);
        grouped[cls][day] = t;
      });
    });
    return grouped;
  }, [entries]);

  const uniqueSubjects = [...new Set(entries.map((e) => e.subject_name).filter(Boolean))];
  const uniqueClasses = [...new Set(entries.map((e) => e.class_name).filter(Boolean))];
  const uniqueRooms = [...new Set(entries.map((e) => e.classroom_name).filter(Boolean))];

  const renderBlock = (item, key) => {
    if (item._type === "break") {
      return (
        <div key={key} className={`rounded-lg border-l-4 border-dashed ${item.color} p-1.5 opacity-80`}>
          <p className="text-[9px] font-mono opacity-70">{fmt12(item.start_time)} - {fmt12(item.end_time)}</p>
          <p className="text-[10px] font-semibold">{item.label === "Lunch Break" ? "🍽️" : "☕"} {item.label}</p>
        </div>
      );
    }
    const color = subjColor(item.subject_name);
    return (
      <div key={key} className={`rounded-lg border-l-4 ${color} p-1.5 transition-all hover:shadow-sm`}>
        <p className="text-[9px] font-mono text-slate-500">{fmt12(item.start_time?.slice(0, 5))} - {fmt12(item.end_time?.slice(0, 5))}</p>
        <p className="text-[11px] font-bold truncate">{item.subject_name}</p>
        {item.classroom_name && <p className="text-[9px] text-slate-400 truncate">{item.classroom_name}</p>}
      </div>
    );
  };

  const renderDayColumn = (day, dayData) => {
    const isToday = day === today;
    return (
      <div key={day} className="min-h-[300px]">
        <div className={`px-2 py-2 text-center border-b ${isToday ? "bg-blue-50 border-blue-200" : "bg-slate-50 border-slate-100"}`}>
          <p className={`text-[10px] font-bold uppercase ${isToday ? "text-blue-700" : "text-slate-500"}`}>{day.slice(0, 3)}</p>
          {isToday && <p className="text-[9px] text-blue-500">Today</p>}
        </div>
        <div className="p-1 space-y-1">
          {dayData.morning?.length > 0 && (
            <>
              <div className="flex items-center gap-1 px-1 pt-1">
                <Sun size={9} className="text-amber-500" />
                <span className="text-[8px] font-bold uppercase text-amber-600">AM</span>
              </div>
              {dayData.morning.map((item, i) => renderBlock(item, `m-${i}`))}
            </>
          )}
          {dayData.afternoon?.length > 0 && (
            <>
              <div className="flex items-center gap-1 px-1 pt-1 border-t border-dashed border-slate-200 mt-1">
                <Moon size={9} className="text-indigo-400" />
                <span className="text-[8px] font-bold uppercase text-indigo-500">PM</span>
              </div>
              {dayData.afternoon.map((item, i) => renderBlock(item, `a-${i}`))}
            </>
          )}
          {(!dayData.morning?.length && !dayData.afternoon?.length) && (
            <div className="flex items-center justify-center h-16 text-[10px] text-slate-300">—</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      <PageHeader title="My Timetable" description={`${profile?.data?.first_name || "Teacher"}'s weekly schedule — morning & afternoon`} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100"><BookOpen size={20} className="text-blue-600" /></div><div><p className="text-2xl font-bold text-slate-900">{entries.length}</p><p className="text-xs text-slate-500">Total Classes</p></div></div></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100"><BookOpen size={20} className="text-emerald-600" /></div><div><p className="text-2xl font-bold text-slate-900">{uniqueSubjects.length}</p><p className="text-xs text-slate-500">Subjects</p></div></div></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100"><Users size={20} className="text-amber-600" /></div><div><p className="text-2xl font-bold text-slate-900">{uniqueClasses.length}</p><p className="text-xs text-slate-500">Classes</p></div></div></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100"><MapPin size={20} className="text-purple-600" /></div><div><p className="text-2xl font-bold text-slate-900">{uniqueRooms.length}</p><p className="text-xs text-slate-500">Rooms</p></div></div></div>
      </div>

      {isLoading ? <LoadingSpinner className="py-20" /> : entries.length === 0 ? (
        <EmptyState icon={Clock} title="No timetable entries" description="No classes assigned yet" />
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByClass).map(([className, days]) => (
            <div key={className} className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white px-5 py-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">{className}</h3>
                <span className="text-xs text-slate-400">{Object.values(days).flat().filter((i) => i._type !== "break").length} classes/week</span>
              </div>
              <div className="grid grid-cols-7 divide-x divide-slate-100 min-w-[800px]">
                {DAYS_OF_WEEK.map((day) => renderDayColumn(day, days[day] || { morning: [], afternoon: [] }))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
