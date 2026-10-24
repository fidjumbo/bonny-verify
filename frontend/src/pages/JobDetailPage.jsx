import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness, CalendarDays, CheckCircle2, MapPin } from "lucide-react";
import { jobApi, unwrapData, getErrorMessage } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import PageHeader from "../components/PageHeader.jsx";

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const jobQuery = useQuery({ queryKey: ["job", id], queryFn: async () => unwrapData(await jobApi.detail(id)) });
  const mutation = useMutation({
    mutationFn: () => jobApi.apply(id, {}),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["my-applications"] }); }
  });
  if (jobQuery.isLoading) return <Loading label="Loading job details..." />;
  if (jobQuery.isError) return <Notice type="error">{getErrorMessage(jobQuery.error, "Unable to load this job.")}</Notice>;
  const job = jobQuery.data?.job || jobQuery.data;
  if (!job) return <Notice type="error">This job could not be found.</Notice>;
  const department = job.department?.name || job.department;
  return <div className="page-stack">
    <Link to="/jobs" className="back-link"><ArrowLeft size={16} /> All jobs</Link>
    <PageHeader eyebrow="JOB DETAILS" title={job.title || "Position details"} description={`${job.company || job.companyName || "Bonny Island employer"} · ${job.location || "Bonny Island"}`} />
    {mutation.isSuccess && <Notice type="success">Your application request was submitted.</Notice>}
    {mutation.isError && <Notice type="error">{getErrorMessage(mutation.error, "Could not submit your application.")}</Notice>}
    <div className="detail-layout"><article className="content-card job-detail-card"><div className="detail-title-row"><span className="detail-icon"><BriefcaseBusiness size={24} /></span><div><span className="status-pill status-open">{job.status || "Published"}</span><h2>About this position</h2></div></div><div className="rich-text">{job.description || "The employer has not added a full description yet."}</div>{department && <div className="detail-section"><h3>Department</h3><p>{department}</p></div>}{job.requiredSkills?.length > 0 && <div className="detail-section"><h3>Required departments / qualifications</h3><div className="tag-list">{job.requiredSkills.map((skill) => <span className="tag" key={skill.name || skill}>{skill.name || skill}</span>)}</div></div>}{job.eligibility?.indigeneOnly && <div className="notice notice-info">This position is restricted to Bonny indigenes.</div>}</article><aside className="content-card apply-card"><h3>Ready to apply?</h3><p>Submit your application and track its progress from My Applications.</p><div className="apply-fact"><MapPin size={17} /><span>{job.location || "Bonny Island"}</span></div>{job.closingAt && <div className="apply-fact"><CalendarDays size={17} /><span>Closes {new Date(job.closingAt).toLocaleDateString()}</span></div>}<button className="btn btn-primary btn-full" disabled={mutation.isPending || job.status === "closed"} onClick={() => mutation.mutate()}>{mutation.isPending ? "Submitting..." : <><CheckCircle2 size={17} /> Apply for this job</>}</button><small className="muted-note">Your profile details may be used during the application review.</small></aside></div>
  </div>;
}