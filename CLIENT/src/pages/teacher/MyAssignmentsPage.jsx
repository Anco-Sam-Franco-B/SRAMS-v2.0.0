import { useTeacherProfile, useTeacherAssignments } from "../../hooks/useTeachers";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import { BookMarked } from "lucide-react";

export default function MyAssignmentsPage() {
  const { data: profile } = useTeacherProfile();
  const teacherId = profile?.data?.id;
  const { data, isLoading } = useTeacherAssignments(teacherId);
  const assignments = data?.data || data || [];

  return (
    <div>
      <PageHeader title="My Assignments" description="Your assigned classes and subjects" />

      {isLoading ? <LoadingSpinner className="py-20" /> : assignments.length === 0 ? (
        <EmptyState icon={BookMarked} title="No assignments" description="You have no subject/class assignments yet" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assignments.map((a, i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">{a.subject_name || "Subject"}</h3>
              <p className="mt-1 text-sm text-slate-500">Class: {a.class_name || "-"}</p>
              <p className="text-sm text-slate-500">Trade: {a.trade_name || "-"}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
