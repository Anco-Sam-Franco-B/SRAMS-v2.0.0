import { Navigate } from "react-router";
import useAuthStore from "../stores/authStore";

export default function GuestGuard({ children }) {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  if (status === "authenticated" && user) {
    if (user.role === "Admin") return <Navigate to="/admin/dashboard" replace />;
    if (user.role === "Student") return <Navigate to="/student/dashboard" replace />;
    if (user.role === "Visitor") return <Navigate to="/pending" replace />;
    return <Navigate to="/teacher/dashboard" replace />;
  }

  return children;
}
