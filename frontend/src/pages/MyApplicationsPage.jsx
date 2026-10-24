import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness, CalendarDays } from "lucide-react";
import { jobApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function MyApplicationsPage() {
  const query = useQuery({ queryKey: ["my-applications"], queryFn: () => jobApi.myApplications({ page: 1, limit: 20 }) });
  const body = unwrapData(query.data);
  const applications = Array.isArray(body) ? body : body?.items || body?.applications || [];
  return <div className="page-stack"><Link to="/jobs" className="back-link"><ArrowLeft size={16} /> Browse jobs</Link><PageHeader eyebrow="YOUR JOB SEARCH" title="My applications" description="Keep track of the jobs you have applied for." />
    {query.isLoading ? <Loading label="Loading your applications..." /> : query.isError ? <Notice type="error">{getErrorMessage(query.error, "Unable to load your applications.")}</Notice> : applications.length === 0 ? <EmptyState title="No applications yet" description="When you apply for a job, its progress will appear here." /> : <div className="simple-list">{applications.map((app) => { const job = app.job || {}; return <article className="simple-list-item" key={app._id || app.id}><span className="simple-list-icon"><BriefcaseBusiness size={20} /></span><div className="simple-list-content"><h3>{job.title || app.jobTitle || "Job application"}</h3><p>{job.company || app.company || "Bonny Island employer"}</p><span className="job-meta"><CalendarDays size={14} /> Applied {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "recently"}</span></div><span className={`status-pill status-${String(app.status || "submitted").toLowerCase()}`}>{app.status || "Submitted"}</span></article>; })}</div>}
  </div>;
}