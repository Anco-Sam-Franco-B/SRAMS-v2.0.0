import useAuthStore from "../../stores/authStore";
import { useStudentDashboard } from "../../hooks/useStudents";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { User } from "lucide-react";
import { formatDate, getInitials } from "../../lib/utils";

export default function StudentProfilePage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading } = useStudentDashboard();
  const student = data?.student;

  if (isLoading) return <LoadingSpinner className="py-20" />;

  return (
    <div>
      <PageHeader title="My Profile" description="View your profile information" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-white">
            {getInitials(student?.first_name, student?.last_name)}
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">{student?.first_name} {student?.last_name}</h2>
          <p className="text-sm text-slate-500">{student?.admission_no}</p>
          <span className="mt-2 inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
            Student
          </span>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-800">Personal Information</h3>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
            <div><dt className="text-slate-500">First Name</dt><dd className="mt-1 font-medium text-slate-900">{student?.first_name}</dd></div>
            <div><dt className="text-slate-500">Last Name</dt><dd className="mt-1 font-medium text-slate-900">{student?.last_name}</dd></div>
            <div><dt className="text-slate-500">Email</dt><dd className="mt-1 font-medium text-slate-900">{student?.email || "N/A"}</dd></div>
            <div><dt className="text-slate-500">Phone</dt><dd className="mt-1 font-medium text-slate-900">{student?.phone || "N/A"}</dd></div>
            <div><dt className="text-slate-500">Gender</dt><dd className="mt-1 font-medium text-slate-900">{student?.gender || "N/A"}</dd></div>
            <div><dt className="text-slate-500">Date of Birth</dt><dd className="mt-1 font-medium text-slate-900">{formatDate(student?.date_of_birth)}</dd></div>
            <div><dt className="text-slate-500">Nationality</dt><dd className="mt-1 font-medium text-slate-900">{student?.nationality || "N/A"}</dd></div>
            <div><dt className="text-slate-500">Country</dt><dd className="mt-1 font-medium text-slate-900">{student?.country || "N/A"}</dd></div>
          </dl>
        </div>

        {/* Academic info */}
        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-800">Academic Information</h3>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-sm">
            <div><dt className="text-slate-500">Trade</dt><dd className="mt-1 font-medium text-slate-900">{student?.trade_name || "N/A"}</dd></div>
            <div><dt className="text-slate-500">Class</dt><dd className="mt-1 font-medium text-slate-900">{student?.class_name || "N/A"}</dd></div>
            <div><dt className="text-slate-500">Status</dt><dd className="mt-1 font-medium text-slate-900">{student?.is_active ? "Active" : "Inactive"}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
