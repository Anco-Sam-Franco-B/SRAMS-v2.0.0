import { Navigate, useLocation } from "react-router";
import useAuthStore from "../stores/authStore";

export default function AuthGuard({ children }) {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status === "unauthenticated") {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
