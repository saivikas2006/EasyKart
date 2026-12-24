import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ allowGuest = false, adminOnly = false }) {
  const { user, isLoggedIn, isGuest } = useAuth();

  if (!isLoggedIn && !(allowGuest && isGuest)) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
