import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, CalendarDays, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { jobApi, userApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Field from "../components/Field.jsx";
import Loading from "../components/Loading.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Notice from "../components/Notice.jsx";

function recordsFrom(response) {
  const data = unwrapData(response);
  if (Array.isArray(data)) return data;
  return data?.items || data?.jobs || data?.results || data?.applications || [];
}

export default function JobsPage() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["jobs", search, department, page],
    queryFn: () => jobApi.list({ search: search || undefined, department: department || undefined, page, limit: 10 }),
    keepPreviousData: true
  });
  const lookups = useQuery({ queryKey: ["lookups"], queryFn: async () => unwrapData(await userApi.lookups()) });
  const jobs = recordsFrom(data);
  const departments = useMemo(() => (lookups.data?.departments || []).map((x) => typeof x === "string" ? x : x.name).filter(Boolean), [lookups.data]);
  const pagination = unwrapData(data) || {};
  return (
    <div className="page-stack">
      <PageHeader eyebrow="WORK & CAREER" title="Find your next opportunity" description="Explore available positions and keep track of your applications." action={<Link to="/my-applications" className="btn btn-outline"><BriefcaseBusiness size={17} /> My applications</Link>} />
      <section className="filter-panel"><div className="filter-search"><Search size={18} /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search job title, company or description..." aria-label="Search jobs" /></div><div className="filter-select"><SlidersHorizontal size={17} /><select value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1); }} aria-label="Filter by department"><option value="">All departments</option>{departments.map((name) => <option key={name}>{name}</option>)}</select></div></section>
      {notice && <Notice type="info">{notice}</Notice>}
      {isLoading ? <Loading label="Loading job openings..." /> : isError ? <Notice type="error">{getErrorMessage(error, "Unable to load jobs. Check that your backend is running.")}</Notice> : jobs.length === 0 ? <EmptyState title="No job openings found" description="Try a different search or come back later for new openings." /> : <>
        <div className="results-caption">{pagination.total ?? jobs.length} {pagination.total === 1 ? "opening" : "openings"} {search || department ? "matching your filters" : "available"}</div>
        <div className="job-list">{jobs.map((job) => <article className="job-card" key={job._id || job.id}><div className="job-company-mark"><BriefcaseBusiness size={22} /></div><div className="job-card-main"><div className="job-card-top"><span className="status-pill status-open">{job.status || "Published"}</span>{job.closingAt && <span className="job-closing"><CalendarDays size={14} /> Closes {new Date(job.closingAt).toLocaleDateString()}</span>}</div><h3>{job.title || "Untitled position"}</h3><div className="job-company">{job.company || job.companyName || "Bonny Island employer"}</div><div className="job-meta"><span><MapPin size={15} />{job.location || "Bonny Island"}</span>{(job.department?.name || job.department) && <span>{job.department?.name || job.department}</span>}</div><p className="job-description">{job.description || "Open the job details to learn more about this position."}</p><div className="job-card-bottom"><span>{job.applicationCount ?? 0} applications</span><Link className="text-link" to={`/jobs/${job._id || job.id}`}>View details <ArrowRight size={16} /></Link></div></div></article>)}</div>
        <div className="pagination-row"><button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage((n) => n - 1)}>Previous</button><span>Page {page}</span><button className="btn btn-outline btn-sm" disabled={jobs.length < 10 || (pagination.pages && page >= pagination.pages)} onClick={() => setPage((n) => n + 1)}>Next</button></div>
      </>}
    </div>
  );
}