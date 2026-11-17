
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";

import useAdminDashboard from "../hooks/useAdminDashboard";

import AdminSecurityNotice from "../components/admin/AdminSecurityNotice";
import AdminStatistics from "../components/admin/AdminStatistics";
import AdminManagementCards from "../components/admin/AdminManagementCards";
import RecentJobs from "../components/admin/RecentJobs";
import AdminFutureIntegrations from "../components/admin/AdminFutureIntegrations";

export default function AdminPage() {
  const { user } = useAuth();

  const { query, data, jobs } = useAdminDashboard();

  if (!["admin", "superadmin", "job_manager"].includes(user?.role)) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
        You do not have permission to access this page.
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8 p-2">
      <PageHeader
        eyebrow="RESTRICTED AREA"
        title="Administration"
        description="Manage and oversee Bonny Verify platform operations."
      />

      <AdminSecurityNotice user={user} />

      <AdminStatistics
        query={query}
        data={data}
        jobs={jobs}
      />

      <AdminManagementCards />

      <RecentJobs
        query={query}
        jobs={jobs}
      />

      <AdminFutureIntegrations />
    </div>
  );
}
