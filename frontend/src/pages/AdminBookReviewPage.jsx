
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpenText,
  CheckCircle2,
  XCircle,
  Eye,
  Clock,
} from "lucide-react";
import { bookApi, unwrapData, getErrorMessage } from "../api.js";

export default function AdminBookReviewPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState("");

  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["admin-pending-books"],
    queryFn: () => bookApi.adminPending({ page: 1, limit: 100 }),
  });

  const body = unwrapData(query.data);
  const books = Array.isArray(body)
    ? body
    : body?.items || body?.books || body?.results || [];

  const approveMutation = useMutation({
    mutationFn: (id) => bookApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-pending-books"] });
      queryClient.invalidateQueries({ queryKey: ["my-books"] });
      setSuccess("Book approved and published successfully.");
      setError("");
    },
    onError: (err) => {
      setError(getErrorMessage(err, "Unable to approve this book."));
      setSuccess("");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => bookApi.reject(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-pending-books"] });
      queryClient.invalidateQueries({ queryKey: ["my-books"] });
      setSuccess("Book rejected successfully.");
      setRejectingId(null);
      setReason("");
      setError("");
    },
    onError: (err) => {
      setError(getErrorMessage(err, "Unable to reject this book."));
      setSuccess("");
    },
  });

  function handleApprove(id) {
    if (!window.confirm("Approve and publish this book?")) return;
    setError("");
    setSuccess("");
    approveMutation.mutate(id);
  }

  function handleReject(id) {
    if (reason.trim().length < 5) {
      setError("Please provide a rejection reason of at least five characters.");
      return;
    }

    setError("");
    setSuccess("");
    rejectMutation.mutate({ id, reason: reason.trim() });
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-12 p-2">
      <Link
        to="/admin"
        className="text-sm font-medium text-gray-500 hover:text-red-600"
      >
        ← Back to Administration
      </Link>

      <header>
        <p className="text-xs font-bold uppercase tracking-widest text-red-600">
          CONTENT MANAGEMENT
        </p>
        <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          Language & History Review
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Review submitted books before publishing them to the community.
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {query.isLoading ? (
        <div className="py-12 text-center text-sm text-gray-500">
          Loading submitted books...
        </div>
      ) : query.isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {getErrorMessage(query.error, "Unable to load submitted books.")}
          <button
            onClick={() => query.refetch()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <Clock size={35} className="mx-auto text-gray-300" />
          <h2 className="mt-4 font-semibold text-gray-900">
            No books awaiting review
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Submitted community books will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {books.map((book) => {
            const id = book._id || book.id;

            return (
              <article
                key={id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <BookOpenText size={24} />
                  </div>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Pending review
                  </span>
                </div>

                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {book.type === "history"
                    ? "Bonny Island History"
                    : "Ibani Language"}
                </p>

                <h2 className="mt-2 text-lg font-bold text-gray-900">
                  {book.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {book.description}
                </p>

                <p className="mt-3 text-xs text-gray-400">
                  Submitted by{" "}
                  {book.creator?.name ||
                    book.creatorName ||
                    "Community contributor"}
                </p>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                  <Link
                    to={`/books/${id}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    <Eye size={16} />
                    Review book
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleApprove(id)}
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    <CheckCircle2 size={16} />
                    Approve
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRejectingId(id);
                      setReason("");
                      setError("");
                    }}
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    <XCircle size={16} />
                    Reject
                  </button>
                </div>

                {rejectingId === id && (
                  <div className="mt-4 space-y-3 rounded-xl border border-red-100 bg-red-50 p-4">
                    <label className="block text-sm font-semibold text-gray-800">
                      Reason for rejection
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                      maxLength={2000}
                      placeholder="Explain why this book is being rejected..."
                      className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none focus:border-red-500"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleReject(id)}
                        disabled={rejectMutation.isPending}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {rejectMutation.isPending ? "Rejecting..." : "Confirm rejection"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectingId(null)}
                        className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
