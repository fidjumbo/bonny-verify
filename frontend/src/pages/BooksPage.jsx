import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpenText, Plus, Search } from "lucide-react";
import { bookApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function BooksPage() {
  const [kind, setKind] = useState("all");
  const [search, setSearch] = useState("");
  const query = useQuery({ queryKey: ["books", kind, search], queryFn: () => bookApi.list({ type: kind === "all" ? undefined : kind, search: search || undefined, page: 1, limit: 12 }) });
  const body = unwrapData(query.data);
  const books = Array.isArray(body) ? body : body?.items || body?.books || body?.results || [];
  return <div className="page-stack"><PageHeader eyebrow="OUR LANGUAGE & HISTORY" title="Keep our heritage alive" description="Discover Ibani language lessons and stories about Bonny Island." action={<Link className="btn btn-primary" to="/books/create"><Plus size={17} /> Create a book</Link>} />
    <div className="filter-panel"><div className="filter-search"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search books..." aria-label="Search books" /></div><div className="filter-select"><BookOpenText size={17} /><select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Filter book type"><option value="all">All books</option><option value="language">Ibani language</option><option value="history">Bonny Island history</option></select></div></div>
    {query.isLoading ? <Loading label="Loading books..." /> : query.isError ? <Notice type="error">{getErrorMessage(query.error, "Unable to load books.")}</Notice> : books.length === 0 ? <EmptyState title="No books found yet" description="Be one of the first to share Ibani language lessons or Bonny Island history." /> : <div className="book-grid">{books.map((book) => <article className="book-card" key={book._id || book.id}><div className={`book-cover ${String(book.type || book.category || "language").toLowerCase() === "history" ? "book-cover-history" : ""}`}><BookOpenText size={34} /><span>{book.type || book.category || "Language"}</span></div><div className="book-card-body"><h3>{book.title || "Untitled book"}</h3><p>{book.description || "Explore this community book."}</p><div className="book-author">By {book.creator?.name || book.creatorName || book.author?.name || "Community contributor"}</div><Link className="text-link" to={`/books/${book._id || book.id}`}>Read book <ArrowRight size={16} /></Link></div></article>)}</div>}
  </div>;
}