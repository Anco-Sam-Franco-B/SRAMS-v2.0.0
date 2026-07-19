import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { studentsApi } from "../../api/students";
import useAuthStore from "../../stores/authStore";

const schema = z.object({
  admission_no: z.string().min(1, "Admission number is required"),
  pin: z.string().length(4, "PIN must be 4 digits"),
});

export default function StudentPinLogin() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const { data: result } = await studentsApi.loginPin(data);
      setUser(result.user);
      navigate("/student/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <img src="/logo-icon.svg" alt="SRAMS" className="mx-auto mb-3 h-12 w-12" />
          <h1 className="text-xl font-bold text-slate-900">Student Login</h1>
          <p className="mt-1 text-sm text-slate-500">Enter your admission number and PIN</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

          <div>
            <label className="block text-sm font-medium text-slate-700">Admission Number</label>
            <input {...register("admission_no")} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="ADM-2026-0001" />
            {errors.admission_no && <p className="mt-1 text-xs text-red-500">{errors.admission_no.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">PIN</label>
            <input type="password" {...register("pin")} maxLength={4} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-center text-lg tracking-[0.5em] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="****" />
            {errors.pin && <p className="mt-1 text-xs text-red-500">{errors.pin.message}</p>}
          </div>

          <button type="submit" className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary/90">
            Sign in
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          <Link to="/login" className="font-medium text-primary hover:underline">Staff login</Link>
        </p>
      </div>
    </div>
  );
}