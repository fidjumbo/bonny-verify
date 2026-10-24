import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { opportunityApi, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Field from "../components/Field.jsx";
import Notice from "../components/Notice.jsx";

export default function CreateOpportunityPage() {
  const [form, setForm] = useState({ title: "", category: "Scholarship", description: "", address: "", contactPhone: "", imageUrl: "", closingAt: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => opportunityApi.create({ ...form, ...(form.closingAt ? { closingAt: new Date(form.closingAt).toISOString() } : {}) }),
    onSuccess: () => { client.invalidateQueries({ queryKey: ["opportunities"] }); navigate("/opportunities"); },
    onError: (err) => setError(getErrorMessage(err, "Unable to create opportunity."))
  });
  function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  return <div className="page-stack"><Link to="/opportunities" className="back-link"><ArrowLeft size={16} /> All opportunities</Link><PageHeader eyebrow="COMMUNITY CONTRIBUTION" title="Post an opportunity" description="Share a scholarship, grant, fundraiser or programme that can benefit people." />{error && <Notice type="error">{error}</Notice>}
    <form className="content-card form-card form-stack" onSubmit={(e) => { e.preventDefault(); setError(""); mutation.mutate(); }}>
      <div className="form-section-heading"><h2>Opportunity details</h2><p>Provide clear information so applicants understand what is being offered.</p></div>
      <Field label="Opportunity title" name="title" value={form.title} onChange={update} placeholder="e.g. Youth skills training programme" required />
      <Field label="Category" as="select" name="category" value={form.category} onChange={update} options={["Scholarship", "Grant", "Fundraiser", "JAMB sponsorship", "Youth empowerment", "Training", "Other"]} required />
      <Field label="Description and eligibility" as="textarea" name="description" value={form.description} onChange={update} placeholder="Explain the opportunity, requirements and how people can apply..." required minLength={20} />
      <Field label="Address / location" name="address" value={form.address} onChange={update} placeholder="Where is this opportunity available?" required />
      <Field label="Contact phone" type="tel" name="contactPhone" value={form.contactPhone} onChange={update} placeholder="Phone number applicants can contact" required />
      <Field label="Image URL (optional)" name="imageUrl" value={form.imageUrl} onChange={update} placeholder="https://..." hint="Direct file uploads will be connected when the backend upload route is confirmed." />
      <Field label="Application deadline (optional)" type="date" name="closingAt" value={form.closingAt} onChange={update} />
      <div className="form-actions"><Link className="btn btn-outline" to="/opportunities">Cancel</Link><button className="btn btn-primary" disabled={mutation.isPending}>{mutation.isPending ? "Publishing..." : "Publish opportunity"} <Send size={16} /></button></div>
    </form>
  </div>;
}