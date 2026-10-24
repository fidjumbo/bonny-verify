import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, MapPin, Plus, Search } from "lucide-react";
import { opportunityApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function OpportunitiesPage() {
  const [search, setSearch] = useState("");
  const query = useQuery({ queryKey: ["opportunities", search], queryFn: () => opportunityApi.list({ search: search || undefined, page: 1, limit: 12 }) });
  const data = unwrapData(query.data);
  const items = Array.isArray(data) ? data : data?.items || data?.opportunities || data?.results || [];
  return <div className="page-stack"><PageHeader eyebrow="COMMUNITY SUPPORT" title="Opportunities for everyone" description="Discover scholarships, grants, fundraisers and empowerment programmes." action={<Link className="btn btn-primary" to="/opportunities/create"><Plus size={17} /> Post opportunity</Link>} />
    <div className="filter-panel"><div className="filter-search"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search opportunities..." aria-label="Search opportunities" /></div></div>
    {query.isLoading ? <Loading label="Loading opportunities..." /> : query.isError ? <Notice type="error">{getErrorMessage(query.error, "Unable to load opportunities.")}</Notice> : items.length === 0 ? <EmptyState title="No opportunities found" description="Check back later or create an opportunity that can help your community." /> : <div className="opportunity-grid">{items.map((item) => <article className="opportunity-card" key={item._id || item.id}><div className="opportunity-image">{item.imageUrl || item.image ? <img src={item.imageUrl || item.image} alt="" loading="lazy" /> : <div className="opportunity-image-placeholder"><CalendarDays size={28} /></div>}<span className="opportunity-category">{item.category || item.type || "Opportunity"}</span></div><div className="opportunity-card-body"><h3>{item.title || "Community opportunity"}</h3><p>{item.description || "Open the details to learn about this opportunity."}</p><div className="opportunity-meta"><MapPin size={15} /> {item.address || item.location || "Bonny Island"}</div>{item.closingAt && <div className="opportunity-meta"><CalendarDays size={15} /> Deadline: {new Date(item.closingAt).toLocaleDateString()}</div>}<Link className="text-link" to={`/opportunities/${item._id || item.id}`}>View opportunity <ArrowRight size={16} /></Link></div></article>)}</div>}
  </div>;
}