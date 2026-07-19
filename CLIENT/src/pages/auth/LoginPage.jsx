import { useState } from "react";
import { Link, useNavigate } from "react-router";
import useAuthStore from "../../stores/authStore";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await login({ email, password });
      if (result?.requires2FA) {
        navigate("/verify-2fa");
        return;
      }
      const role = result?.user?.role;
      if (role === "Admin") navigate("/admin/dashboard");
      else if (role === "Student") navigate("/student/dashboard");
      else if (role === "Visitor") navigate("/pending");
      else navigate("/teacher/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 bg-slate-900 lg:flex lg:flex-col lg:items-center lg:justify-center">
        <div className="text-center">
          <img src="/logo-icon.svg" alt="SRAMS" className="mx-auto mb-4 h-24 w-24" />
          <h1 className="text-4xl font-bold text-white">SRAMS</h1>
          <p className="mt-2 text-lg text-white/60">Student Records & Academic Management</p>
        </div>
      </div>
      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">Sign in to your account</p>

          {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="admin@srams.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="Enter password" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            <Link to="/register" className="font-medium text-blue-600 hover:underline">Register</Link>
            {" · "}
            <Link to="/forgot-password" className="text-slate-500 hover:underline">Forgot password?</Link>
            {" · "}
            <Link to="/student-login" className="text-slate-500 hover:underline">Student login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}