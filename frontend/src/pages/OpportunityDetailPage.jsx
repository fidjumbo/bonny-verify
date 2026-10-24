import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin, Phone, Send } from "lucide-react";
import { opportunityApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import { useState } from "react";

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const [error, setError] = useState("");
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["opportunity", id], queryFn: () => opportunityApi.detail(id) });
  const mutation = useMutation({ mutationFn: () => opportunityApi.apply(id, {}), onSuccess: () => client.invalidateQueries({ queryKey: ["opportunity", id] }), onError: (err) => setError(getErrorMessage(err, "Could not submit your application.")) });
  if (query.isLoading) return <Loading label="Loading opportunity..." />;
  if (query.isError) return <Notice type="error">{getErrorMessage(query.error, "Unable to load this opportunity.")}</Notice>;
  const item = unwrapData(query.data)?.opportunity || unwrapData(query.data);
  if (!item) return <Notice type="error">Opportunity not found.</Notice>;
  return <div className="page-stack"><Link to="/opportunities" className="back-link"><ArrowLeft size={16} /> All opportunities</Link><PageHeader eyebrow={item.category || item.type || "COMMUNITY OPPORTUNITY"} title={item.title || "Opportunity details"} description={item.address || item.location || "Bonny Island"} />{error && <Notice type="error">{error}</Notice>}{mutation.isSuccess && <Notice type="success">Your application was submitted.</Notice>}
    <div className="detail-layout"><article className="content-card job-detail-card">{(item.imageUrl || item.image) && <img className="detail-cover-image" src={item.imageUrl || item.image} alt="" />}<div className="rich-text">{item.description || "No additional details have been provided."}</div>{item.closingAt && <div className="detail-section"><h3>Application deadline</h3><p>{new Date(item.closingAt).toLocaleDateString()}</p></div>}</article><aside className="content-card apply-card"><h3>Interested in this opportunity?</h3><p>Submit your interest and follow up using the contact details provided.</p><div className="apply-fact"><MapPin size={17} />{item.address || item.location || "Bonny Island"}</div>{item.contactPhone && <div className="apply-fact"><Phone size={17} />{item.contactPhone}</div>}{item.closingAt && <div className="apply-fact"><CalendarDays size={17} />{new Date(item.closingAt).toLocaleDateString()}</div>}<button className="btn btn-primary btn-full" disabled={mutation.isPending} onClick={() => mutation.mutate()}>{mutation.isPending ? "Submitting..." : <>Apply / register interest <Send size={16} /></>}</button></aside></div>
  </div>;
}