import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, BriefcaseBusiness, UsersRound, CalendarDays } from "lucide-react";
import { jobApi, unwrapData, getErrorMessage } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Notice from "../components/Notice.jsx";
import Loading from "../components/Loading.jsx";

export default function AdminPage() {
  const { user } = useAuth();
  const query = useQuery({ queryKey: ["admin-jobs"], queryFn: () => jobApi.list({ page: 1, limit: 10 }) });
  const data = unwrapData(query.data);
  const jobs = Array.isArray(data) ? data : data?.items || data?.jobs || [];
  if (!["admin", "superadmin", "job_manager"].includes(user?.role)) return <Notice type="error">You do not have permission to access this page.</Notice>;
  return <div className="page-stack"><PageHeader eyebrow="RESTRICTED AREA" title="Administration" description="Administrative overview for authorized staff." />
    <div className="admin-warning"><ShieldCheck size={22} /><div><strong>Role-protected area</strong><p>Only accounts granted an administrative role by the platform can use this section. Do not assign roles from the browser.</p></div></div>
    <div className="admin-stat-grid"><div className="admin-stat"><span className="shortcut-icon red"><BriefcaseBusiness size={20} /></span><span>Recent jobs</span><strong>{query.isLoading ? "—" : (data?.total ?? jobs.length)}</strong></div><div className="admin-stat"><span className="shortcut-icon gold"><UsersRound size={20} /></span><span>Staff tools</span><strong>Role controlled</strong></div><div className="admin-stat"><span className="shortcut-icon green"><CalendarDays size={20} /></span><span>Opportunity review</span><strong>Backend dependent</strong></div></div>
    <section className="content-card"><h2>Recent job openings</h2>{query.isLoading ? <Loading label="Loading jobs..." /> : query.isError ? <Notice type="error">{getErrorMessage(query.error, "Unable to load jobs.")}</Notice> : jobs.length === 0 ? <p className="muted-note">No jobs found.</p> : <div className="simple-list">{jobs.map((job) => <article className="simple-list-item" key={job._id || job.id}><span className="simple-list-icon"><BriefcaseBusiness size={19} /></span><div className="simple-list-content"><h3>{job.title}</h3><p>{job.company || "Employer"} · {job.department?.name || job.department || "Department not set"}</p></div><span className={`status-pill status-${String(job.status || "published").toLowerCase()}`}>{job.status || "Published"}</span></article>)}</div>}</section>
    <Notice type="info">Job application review, employment records, staff assignment and complaint resolution will be enabled against the existing backend routes during integration. This screen does not create or change staff permissions.</Notice>
  </div>;
}