import { Link } from "react-router";
import { FileQuestion } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <FileQuestion size={64} className="mb-4 text-slate-300" />
      <h1 className="text-3xl font-bold text-slate-900">404</h1>
      <p className="mt-2 text-slate-500">Page not found</p>
      <Link to="/" className="mt-6 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
        Go home
      </Link>
    </div>
  );
}