
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  BookOpenText,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Send,
} from "lucide-react";
import { bookApi, unwrapData, getErrorMessage } from "../api.js";

const filters = [
  { value: "all", label: "All books" },
  { value: "draft", label: "Drafts" },
  { value: "pending_review", label: "Pending review" },
  { value: "published", label: "Published" },
  { value: "rejected", label: "Rejected" },
];

function statusInfo(status) {
  const statuses = {
    draft: {
      label: "Draft",
      color: "bg-gray-100 text-gray-700",
      icon: Pencil,
    },
    pending_review: {
      label: "Pending review",
      color: "bg-amber-50 text-amber-700",
      icon: Clock,
    },
    published: {
      label: "Published",
      color: "bg-green-50 text-green-700",
      icon: CheckCircle2,
    },
    rejected: {
      label: "Rejected",
      color: "bg-red-50 text-red-700",
      icon: XCircle,
    },
  };

  return statuses[status] || statuses.draft;
}

export default function MyBooksPage() {
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["my-books", filter],
    queryFn: () =>
      bookApi.myBooks({
        page: 1,
        limit: 100,
        ...(filter !== "all" ? { status: filter } : {}),
      }),
  });

  const body = unwrapData(query.data);

  const books = Array.isArray(body)
    ? body
    : body?.items || body?.books || body?.results || [];

  const deleteMutation = useMutation({
    mutationFn: (id) => bookApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-books"] });
      setSuccess("Book deleted successfully.");
      setError("");
    },
    onError: (err) => {
      setError(getErrorMessage(err, "Unable to delete this book."));
      setSuccess("");
    },
  });

    const submitMutation = useMutation({
    mutationFn: (id) => bookApi.submit(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-books"] });
      setSuccess("Your book has been submitted for Admin review.");
      setError("");
    },
    onError: (err) => {
      setError(getErrorMessage(err, "Unable to submit your book."));
      setSuccess("");
    },
  });

  function handleSubmit(id) {
    const confirmed = window.confirm(
      "Submit this book for Admin review? You won't be able to edit it while it is under review."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    submitMutation.mutate(id);
  }

  async function handleDelete(book) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${book.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    deleteMutation.mutate(book._id || book.id);
  }

  return (
    <div className="mx-auto w-full p-2 max-w-6xl space-y-6 pb-12">

      <Link
        to="/books"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600"
      >
        <BookOpenText size={17} />
        Language & History
      </Link>

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            Your Library
          </p>
          <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
            My Books
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your drafts, submissions and published books.
          </p>
        </div>

        <Link
          to="/books/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
        >
          <Plus size={18} />
          Create a book
        </Link>
      </header>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto border-b border-gray-200 pb-3">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              filter === item.value
                ? "bg-red-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {query.isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl bg-gray-100"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {query.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {getErrorMessage(query.error, "Unable to load your books.")}
          <button
            onClick={() => query.refetch()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty */}
      {!query.isLoading && !query.isError && books.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
            <BookOpenText size={26} />
          </div>

          <h2 className="text-lg font-semibold text-gray-900">
            No books found
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            Your saved drafts and published books will appear here.
          </p>

          <Link
            to="/books/create"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={17} />
            Create your first book
          </Link>
        </div>
      )}

      {/* Books */}
      {!query.isLoading && !query.isError && books.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const id = book._id || book.id;
            const status = statusInfo(book.status);
            const StatusIcon = status.icon;

            return (
              <article
                key={id}
                className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
              >
                <div
                  className={`flex h-32 items-center justify-center ${
                    book.type === "history"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  <BookOpenText size={42} strokeWidth={1.5} />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      {book.type === "history"
                        ? "Bonny Island History"
                        : "Ibani Language"}
                    </span>

                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${status.color}`}>
                      <StatusIcon size={13} />
                      {status.label}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-gray-900">
                    {book.title}
                  </h3>

                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                    {book.description}
                  </p>

                  {book.isOfficial && (
                    <span className="mt-3 w-fit rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                      Official Bonny Verify Book
                    </span>
                  )}

                  {book.status === "rejected" && book.rejectionReason && (
                    <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3">
                      <p className="text-xs font-bold text-red-700">
                        Admin's feedback
                      </p>
                      <p className="mt-1 text-sm text-red-600">
                        {book.rejectionReason}
                      </p>
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap gap-2 border-t border-gray-100 pt-4 mt-5">
                    {book.status === "published" && (
                      <Link
                        to={`/books/${id}`}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        <Eye size={16} />
                        Read
                      </Link>
                    )}

                    {["draft", "rejected"].includes(book.status) && (
                      <Link
                        to={`/books/create?edit=${id}`}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                      >
                        <Pencil size={16} />
                        Continue editing
                      </Link>
                    )}

                    {["draft", "rejected"].includes(book.status) && (
  <button
    type="button"
    onClick={() => handleSubmit(id)}
    disabled={submitMutation.isPending}
    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm font-semibold text-green-700 hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <Send size={16} />
    Submit for Review
  </button>
)}

                    {book.status === "pending_review" && (
                      <span className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-700">
                        <Clock size={16} />
                        Awaiting Admin
                      </span>
                    )}

                    {["draft", "rejected"].includes(book.status) && (
                      <button
                        type="button"
                        onClick={() => handleDelete(book)}
                        disabled={deleteMutation.isPending}
                        className="rounded-lg border border-gray-200 p-2.5 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        title="Delete book"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>

                  <p className="mt-3 text-xs text-gray-400">
                    Updated{" "}
                    {book.updatedAt
                      ? new Date(book.updatedAt).toLocaleDateString()
                      : "recently"}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {query.isFetching && !query.isLoading && (
        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
          <RefreshCw size={13} className="animate-spin" />
          Updating books...
        </div>
      )}
    </div>
  );
}
