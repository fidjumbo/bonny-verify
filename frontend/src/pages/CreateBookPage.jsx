import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpenText } from "lucide-react";
import { bookApi, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Field from "../components/Field.jsx";
import Notice from "../components/Notice.jsx";

export default function CreateBookPage() {
  const [form, setForm] = useState({ title: "", description: "", type: "language", creatorName: "", content: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const client = useQueryClient();
  const mutation = useMutation({ mutationFn: () => bookApi.create({ ...form, pages: [{ title: form.title, content: form.content }] }), onSuccess: () => { client.invalidateQueries({ queryKey: ["books"] }); navigate("/books"); }, onError: (err) => setError(getErrorMessage(err, "Unable to create this book.")) });
  function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  return <div className="page-stack"><Link to="/books" className="back-link"><ArrowLeft size={16} /> All books</Link><PageHeader eyebrow="COMMUNITY KNOWLEDGE" title="Create a book" description="Start a language lesson or document a piece of Bonny Island history." />{error && <Notice type="error">{error}</Notice>}
    <form className="content-card form-card form-stack" onSubmit={(e) => { e.preventDefault(); setError(""); mutation.mutate(); }}><div className="form-section-heading"><span className="detail-icon"><BookOpenText size={23} /></span><div><h2>Book information</h2><p>You can start with one page and expand your book later.</p></div></div>
      <Field label="Book title" name="title" value={form.title} onChange={update} placeholder="e.g. Everyday Ibani greetings" required />
      <Field label="Book type" as="select" name="type" value={form.type} onChange={update} options={[{ value: "language", label: "Ibani language" }, { value: "history", label: "Bonny Island history" }]} required />
      <Field label="Creator name" name="creatorName" value={form.creatorName} onChange={update} placeholder="Name to show readers" />
      <Field label="Short description" as="textarea" name="description" value={form.description} onChange={update} placeholder="What will readers learn from this book?" required />
      <Field label="First page content" as="textarea" name="content" value={form.content} onChange={update} placeholder="Write your first lesson or history entry..." required />
      <div className="notice notice-info">This initial form supports text. Audio, video, image pages and paid-book tokens need their corresponding backend upload and payment endpoints to be confirmed.</div>
      <div className="form-actions"><Link className="btn btn-outline" to="/books">Cancel</Link><button className="btn btn-primary" disabled={mutation.isPending}>{mutation.isPending ? "Creating..." : "Create book"}</button></div>
    </form>
  </div>;
}