import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { MessageSquareWarning, Plus } from "lucide-react";
import { complaintApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Field from "../components/Field.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function ComplaintsPage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ company: "", subject: "", description: "" });
  const [error, setError] = useState("");
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["complaints"], queryFn: () => complaintApi.list({ page: 1, limit: 20 }) });
  const mutation = useMutation({ mutationFn: () => complaintApi.create(form), onSuccess: () => { setForm({ company: "", subject: "", description: "" }); setShowForm(false); client.invalidateQueries({ queryKey: ["complaints"] }); }, onError: (err) => setError(getErrorMessage(err, "Unable to submit your complaint.")) });
  const body = unwrapData(query.data);
  const items = Array.isArray(body) ? body : body?.items || body?.complaints || [];
  function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  return <div className="page-stack"><PageHeader eyebrow="WORKPLACE SUPPORT" title="Workplace complaints" description="Submit a workplace concern and follow its status." action={<button className="btn btn-primary" onClick={() => setShowForm(!showForm)}><Plus size={17} /> Submit complaint</button>} />
    {error && <Notice type="error">{error}</Notice>}
    {showForm && <form className="content-card form-card form-stack" onSubmit={(e) => { e.preventDefault(); setError(""); mutation.mutate(); }}><h2>Complaint details</h2><Field label="Company / workplace" name="company" value={form.company} onChange={update} required placeholder="Company name" /><Field label="Subject" name="subject" value={form.subject} onChange={update} required placeholder="Briefly describe the issue" /><Field label="Description" as="textarea" name="description" value={form.description} onChange={update} required minLength={10} placeholder="Explain what happened and when..." /><div className="form-actions"><button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button><button className="btn btn-primary" disabled={mutation.isPending}>{mutation.isPending ? "Submitting..." : "Submit complaint"}</button></div></form>}
    {query.isLoading ? <Loading label="Loading complaints..." /> : query.isError ? <Notice type="error">{getErrorMessage(query.error, "Unable to load complaints.")}</Notice> : items.length === 0 ? <EmptyState title="No complaints submitted" description="Your submitted workplace complaints will be listed here." /> : <div className="simple-list">{items.map((item) => <article className="simple-list-item" key={item._id || item.id}><span className="simple-list-icon"><MessageSquareWarning size={20} /></span><div className="simple-list-content"><h3>{item.subject}</h3><p>{item.company || "Workplace"} · {item.description}</p><span className="muted-note">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}</span></div><span className={`status-pill status-${String(item.status || "submitted").toLowerCase()}`}>{String(item.status || "submitted").replaceAll("_", " ")}</span></article>)}</div>}
  </div>;
}