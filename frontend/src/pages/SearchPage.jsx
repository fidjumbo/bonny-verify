import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { Search, ArrowRight } from "lucide-react";
import { searchApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const query = useQuery({ queryKey: ["global-search", q], queryFn: () => searchApi.search({ q, page: 1, limit: 20 }), enabled: Boolean(q.trim()) });
  const body = unwrapData(query.data);
  const results = Array.isArray(body) ? body : body?.items || body?.results || [];
  return <div className="page-stack"><PageHeader eyebrow="DISCOVER" title="Search Bonny Verify" description="Search for jobs, opportunities and community books." /><form className="filter-panel" onSubmit={(e) => { e.preventDefault(); setParams({ q: new FormData(e.currentTarget).get("q") }); }}><div className="filter-search"><Search size={18} /><input name="q" defaultValue={q} placeholder="What are you looking for?" aria-label="Search" /></div><button className="btn btn-primary">Search</button></form>
    {!q ? <EmptyState title="What are you looking for?" description="Enter a keyword to search across Bonny Verify." /> : query.isLoading ? <Loading label="Searching..." /> : query.isError ? <Notice type="error">{getErrorMessage(query.error, "Search is unavailable right now.")}</Notice> : results.length === 0 ? <EmptyState title="No results found" description={`We couldn't find anything for “${q}”. Try another keyword.`} /> : <div className="simple-list">{results.map((result, index) => { const type = String(result.type || result.resourceType || "job").toLowerCase(); const route = type.includes("book") ? `/books/${result._id || result.id}` : type.includes("opportun") ? `/opportunities/${result._id || result.id}` : `/jobs/${result._id || result.id}`; return <Link className="simple-list-item search-result" to={route} key={result._id || result.id || index}><div className="simple-list-content"><span className="eyebrow">{type}</span><h3>{result.title || result.name || "Search result"}</h3><p>{result.description || result.summary || ""}</p></div><ArrowRight size={17} /></Link>; })}</div>}
  </div>;
}