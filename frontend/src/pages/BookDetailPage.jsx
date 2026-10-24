import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpenText } from "lucide-react";
import { bookApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";

export default function BookDetailPage() {
  const { id } = useParams();
  const query = useQuery({ queryKey: ["book", id], queryFn: () => bookApi.detail(id) });
  if (query.isLoading) return <Loading label="Opening book..." />;
  if (query.isError) return <Notice type="error">{getErrorMessage(query.error, "Unable to open this book.")}</Notice>;
  const book = unwrapData(query.data)?.book || unwrapData(query.data);
  if (!book) return <Notice type="error">Book not found.</Notice>;
  const pages = book.pages || [];
  return <div className="page-stack"><Link to="/books" className="back-link"><ArrowLeft size={16} /> All books</Link><PageHeader eyebrow={book.type || "COMMUNITY BOOK"} title={book.title || "Untitled book"} description={`By ${book.creator?.name || book.creatorName || book.author?.name || "Community contributor"}`} />
    <article className="content-card reader-card"><div className="reader-banner"><BookOpenText size={32} /><div><span className="eyebrow">BONNY VERIFY LIBRARY</span><h2>{book.title}</h2><p>{book.description}</p></div></div>{pages.length ? pages.map((page, index) => <section className="reader-page" key={page._id || index}><div className="reader-page-number">PAGE {index + 1}</div><h3>{page.title || `Page ${index + 1}`}</h3><div className="rich-text">{page.content || page.text || ""}</div>{page.imageUrl && <img className="detail-cover-image" src={page.imageUrl} alt="" loading="lazy" />}{page.audioUrl && <audio controls src={page.audioUrl} />}{page.videoUrl && <video controls src={page.videoUrl} />}</section>) : <div className="rich-text">{book.content || "This book does not have readable pages yet."}</div>}</article>
  </div>;
}