import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loading from "./Loading.jsx";

export default function ChairmanRoute() {
  const { user, ready, isAuthenticated } = useAuth();

  if (!ready) {
    return <Loading label="Restoring your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const isChairman =
    user?.role === "job_manager" &&
    user?.jobOfficePosition === "chairman";

  if (!isChairman) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}