
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const PLATFORM_ADMIN_EMAIL = "fidatemie@gmail.com";

export default function PlatformAdminRoute() {
  const { user } = useAuth();

  const authorized =
    ["admin", "superadmin"].includes(user?.role) &&
    user?.email?.trim().toLowerCase() === PLATFORM_ADMIN_EMAIL;

  return authorized ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
