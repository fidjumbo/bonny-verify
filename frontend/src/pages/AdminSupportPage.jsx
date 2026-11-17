
import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { MessageCircle, Send, CheckCircle2 } from "lucide-react";
import {
  supportApi,
  unwrapData,
  getErrorMessage,
} from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";

export default function AdminSupportPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState("pending");
  const [selectedId, setSelectedId] = useState(null);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");

  const isAdmin = ["admin", "superadmin"].includes(user?.role);

  const requestsQuery = useQuery({
    queryKey: ["admin-support-requests", filter],
    queryFn: async () =>
      unwrapData(await supportApi.adminList(
        filter === "all" ? {} : { status: filter }
      )),
    enabled: isAdmin,
  });

  const requests = Array.isArray(requestsQuery.data)
    ? requestsQuery.data
    : [];

  const selected = requests.find(
    (item) => item._id === selectedId
  );

  const replyMutation = useMutation({
    mutationFn: ({ id, message }) =>
      supportApi.reply(id, message),
    onSuccess: async () => {
      setReply("");
      setError("");
      await queryClient.invalidateQueries({
        queryKey: ["admin-support-requests"],
      });
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  const resolveMutation = useMutation({
    mutationFn: (id) => supportApi.resolve(id),
    onSuccess: async () => {
      setError("");
      await queryClient.invalidateQueries({
        queryKey: ["admin-support-requests"],
      });
      setSelectedId(null);
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  function handleReply(event) {
    event.preventDefault();

    if (!reply.trim() || !selectedId) return;

    setError("");
    replyMutation.mutate({
      id: selectedId,
      message: reply.trim(),
    });
  }

  if (!isAdmin) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        You do not have permission to access Admin Support.
      </div>
    );
  }

  return (
    <div className="page-stack p-2">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Help & Support"
        description="Manage support requests and communicate with Bonny Verify users."
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { value: "pending", label: "Pending" },
          { value: "resolved", label: "Resolved" },
          { value: "all", label: "All requests" },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => {
              setFilter(item.value);
              setSelectedId(null);
              setError("");
            }}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              filter === item.value
                ? "bg-red-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="content-card space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Support requests
          </h2>

          {requestsQuery.isLoading ? (
            <p className="text-sm text-slate-500">
              Loading support requests...
            </p>
          ) : requestsQuery.isError ? (
            <p className="text-sm text-red-600">
              Could not load support requests.
            </p>
          ) : requests.length === 0 ? (
            <div className="rounded-xl bg-slate-50 p-5 text-center">
              <MessageCircle className="mx-auto mb-2 text-slate-400" />
              <p className="text-sm text-slate-500">
                No support requests found.
              </p>
            </div>
          ) : (
            requests.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => {
                  setSelectedId(item._id);
                  setError("");
                }}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selectedId === item._id
                    ? "border-red-400 bg-red-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {item.subject}
                  </span>

                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                      item.status === "resolved"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-600">
                  {item.user?.firstName} {item.user?.surname}
                </p>

                <p className="text-xs text-slate-400">
                  {item.user?.email}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {item.messages?.length || 0} messages
                </p>
              </button>
            ))
          )}
        </section>

        <section className="content-card space-y-4">
          {!selected ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <MessageCircle size={32} className="mb-3 text-slate-300" />
              <h2 className="font-semibold text-slate-700">
                Select a support request
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose a request to view the conversation and reply.
              </p>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  {selected.subject}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selected.user?.firstName} {selected.user?.surname}
                </p>

                <p className="text-xs text-slate-400">
                  {selected.user?.email}
                </p>
              </div>

              <div className="max-h-[450px] space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-4">
                {(selected.messages || []).map((item, index) => {
                  const adminMessage = item.senderRole === "admin";

                  return (
                    <div
                      key={item._id || index}
                      className={`max-w-[85%] rounded-xl p-3 ${
                        adminMessage
                          ? "ml-auto bg-red-600 text-white"
                          : "mr-auto border border-slate-200 bg-white text-slate-800"
                      }`}
                    >
                      <p className="mb-1 text-xs font-semibold opacity-75">
                        {adminMessage ? "You (Admin)" : "User"}
                      </p>

                      <p className="whitespace-pre-wrap text-sm">
                        {item.message}
                      </p>

                      <p className="mt-2 text-right text-[10px] opacity-70">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString()
                          : ""}
                      </p>
                    </div>
                  );
                })}
              </div>

              {selected.status === "pending" ? (
                <>
                  <form onSubmit={handleReply} className="space-y-3">
                    <textarea
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      rows={3}
                      maxLength={5000}
                      placeholder="Write your reply to the user..."
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                      required
                    />

                    <button
                      type="submit"
                      disabled={
                        replyMutation.isPending || !reply.trim()
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      <Send size={16} />
                      {replyMutation.isPending
                        ? "Sending..."
                        : "Send reply"}
                    </button>
                  </form>

                  <button
                    type="button"
                    disabled={resolveMutation.isPending}
                    onClick={() =>
                      resolveMutation.mutate(selected._id)
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
                  >
                    <CheckCircle2 size={17} />
                    {resolveMutation.isPending
                      ? "Resolving..."
                      : "Mark as resolved"}
                  </button>
                </>
              ) : (
                <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
                  This support request has been resolved.
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
