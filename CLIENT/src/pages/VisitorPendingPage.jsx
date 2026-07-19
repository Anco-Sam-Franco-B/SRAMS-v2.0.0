import { useNavigate } from "react-router";
import useAuthStore from "../stores/authStore";
import { Clock, Mail, Shield } from "lucide-react";

export default function VisitorPendingPage() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="flex w-full flex-col items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <div className="mb-8 text-center">
            <img src="/logo-icon.svg" alt="SRAMS" className="mx-auto mb-3 h-16 w-16" />
            <h1 className="text-2xl font-bold text-slate-900">SRAMS</h1>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 mx-auto">
              <Clock size={32} className="text-amber-600" />
            </div>

            <h2 className="text-center text-xl font-bold text-slate-900">
              Account Pending Approval
            </h2>
            <p className="mt-2 text-center text-sm text-slate-500">
              Hi {user?.first_name || "there"}, your account is registered as a <strong>Visitor</strong> and is waiting for an administrator to assign you a role.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                <Shield size={18} className="mt-0.5 text-slate-400 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-700">What happens next?</p>
                  <p className="text-xs text-slate-500">An admin will review your account and assign you the appropriate role (Teacher, Student, etc.).</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                <Mail size={18} className="mt-0.5 text-slate-400 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-700">Contact your administrator</p>
                  <p className="text-xs text-slate-500">If you need urgent access, please contact your school administrator to approve your account.</p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <div className="rounded-lg bg-slate-100 p-3 text-center text-sm">
                <span className="text-slate-500">Logged in as:</span>{" "}
                <span className="font-medium text-slate-900">{user?.email}</span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleLogout}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Student Records & Academic Management System
          </p>
        </div>
      </div>
    </div>
  );
}