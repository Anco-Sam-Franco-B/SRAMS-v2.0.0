import { useState } from "react";
import { useSearchParams, Link } from "react-router";
import { useResetPassword } from "../../hooks/useAuth";
import { CheckCircle } from "lucide-react";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const resetPassword = useResetPassword();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await resetPassword.mutateAsync({ token, password });
    setDone(true);
  };

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-sm text-center">
          <CheckCircle size={48} className="mx-auto mb-4 text-emerald-500" />
          <h1 className="text-xl font-bold text-slate-900">Password reset successful</h1>
          <Link to="/login" className="mt-6 inline-block text-sm font-medium text-primary hover:underline">Go to login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <img src="/logo-icon.svg" alt="SRAMS" className="mx-auto mb-3 h-12 w-12" />
          <h1 className="text-xl font-bold text-slate-900">Reset password</h1>
        </div>
        {!token ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-center text-sm text-slate-500">
            Invalid or missing reset token.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <label className="block text-sm font-medium text-slate-700">New Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <button type="submit" disabled={resetPassword.isPending} className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50">
              {resetPassword.isPending ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}