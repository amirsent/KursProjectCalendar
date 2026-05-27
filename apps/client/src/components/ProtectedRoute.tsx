import { Navigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";

export function ProtectedRoute({
  children,
  role
}: {
  children: React.ReactNode;
  role?: "CLIENT" | "ADMIN";
}) {
  const { user } = useAppSelector((state) => state.auth);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}
