import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router";
import { authApi } from "../../api/auth";
import { CheckCircle, XCircle } from "lucide-react";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }
    authApi.verifyEmail(token)
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm text-center">
        {status === "loading" && <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />}
        {status === "success" && (
          <>
            <CheckCircle size={48} className="mx-auto mb-4 text-emerald-500" />
            <h1 className="text-xl font-bold text-slate-900">Email verified</h1>
            <p className="mt-2 text-sm text-slate-500">Your email has been verified successfully.</p>
            <Link to="/login" className="mt-6 inline-block text-sm font-medium text-primary hover:underline">Go to login</Link>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle size={48} className="mx-auto mb-4 text-red-500" />
            <h1 className="text-xl font-bold text-slate-900">Verification failed</h1>
            <p className="mt-2 text-sm text-slate-500">Invalid or expired verification token.</p>
            <Link to="/login" className="mt-6 inline-block text-sm font-medium text-primary hover:underline">Go to login</Link>
          </>
        )}
      </div>
    </div>
  );
}