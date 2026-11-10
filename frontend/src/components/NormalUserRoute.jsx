import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NormalUserRoute() {
  const { user } = useAuth();

  if (user?.role === "job_manager") {
    return <Navigate to="/job-office" replace />;
  }

  return <Outlet />;
}