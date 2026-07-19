import { useTeacherProfile } from "../../hooks/useTeachers";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { getInitials } from "../../lib/utils";

export default function TeacherProfilePage() {
  const { data, isLoading } = useTeacherProfile();
  const teacher = data?.data || data;

  if (isLoading) return <LoadingSpinner className="py-20" />;

  return (
    <div>
      <PageHeader title="My Profile" description="Your teacher profile" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-white">
            {getInitials(teacher?.first_name, teacher?.last_name)}
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">{teacher?.first_name} {teacher?.last_name}</h2>
          <p className="text-sm text-slate-500">{teacher?.email}</p>
          <span className="mt-2 inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Teacher</span>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-800">Details</h3>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
            <div><dt className="text-slate-500">Trade</dt><dd className="mt-1 font-medium text-slate-900">{teacher?.trade_name || "N/A"}</dd></div>
            <div><dt className="text-slate-500">Employee No</dt><dd className="mt-1 font-medium text-slate-900">{teacher?.employee_no || "N/A"}</dd></div>
            <div><dt className="text-slate-500">Status</dt><dd className="mt-1 font-medium text-slate-900">{teacher?.is_active ? "Active" : "Inactive"}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
