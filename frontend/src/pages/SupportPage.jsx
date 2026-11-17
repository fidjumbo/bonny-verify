
import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { supportApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";

export default function SupportPage() {
  const queryClient = useQueryClient();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState("");

  const requestsQuery = useQuery({
    queryKey: ["my-support-requests"],
    queryFn: async () => unwrapData(await supportApi.mine()),
  });

  const conversationQuery = useQuery({
    queryKey: ["support-conversation", selectedId],
    queryFn: async () => unwrapData(await supportApi.detail(selectedId)),
    enabled: Boolean(selectedId),
  });

  const createMutation = useMutation({
    mutationFn: (payload) => supportApi.create(payload),
    onSuccess: async (response) => {
      const conversation = unwrapData(response);
      setSubject("");
      setMessage("");
      setError("");
      await queryClient.invalidateQueries({
        queryKey: ["my-support-requests"],
      });
      if (conversation?._id) setSelectedId(conversation._id);
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, message }) => supportApi.reply(id, message),
    onSuccess: async () => {
      setReply("");
      setError("");
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["support-conversation", selectedId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["my-support-requests"],
        }),
      ]);
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  const requests = Array.isArray(requestsQuery.data)
    ? requestsQuery.data
    : [];

  const conversation = conversationQuery.data;
  const messages = conversation?.messages || [];

  function submitRequest(event) {
    event.preventDefault();
    setError("");

    if (!subject.trim() || !message.trim()) {
      setError("Please enter a subject and message.");
      return;
    }

    createMutation.mutate({
      subject: subject.trim(),
      message: message.trim(),
    });
  }

  function submitReply(event) {
    event.preventDefault();
    if (!reply.trim() || !selectedId) return;

    replyMutation.mutate({
      id: selectedId,
      message: reply.trim(),
    });
  }

  return (
    <div className="page-stack p-2">
      <PageHeader
        eyebrow="HELP CENTRE"
        title="Help & Support"
        description="Contact the Bonny Verify Admin if you need assistance."
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="content-card space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Contact Admin
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Describe the problem you're experiencing.
            </p>
          </div>

          <form onSubmit={submitRequest} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Subject
              </label>
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                maxLength={150}
                placeholder="e.g. Problem updating my profile"
                className="w-full rounded-xl border border-gray-300 px-3 py-3 outline-none focus:border-red-500"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Describe your issue
              </label>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={5000}
                rows={5}
                placeholder="Explain how we can help you..."
                className="w-full rounded-xl border border-gray-300 px-3 py-3 outline-none focus:border-red-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full rounded-xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {createMutation.isPending ? "Sending..." : "Send request"}
            </button>
          </form>
        </section>

        <section className="content-card space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              My Support Requests
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              View your previous conversations with Admin.
            </p>
          </div>

          {requestsQuery.isLoading ? (
            <p className="text-sm text-gray-500">Loading requests...</p>
          ) : requestsQuery.isError ? (
            <p className="text-sm text-red-600">
              Could not load your support requests.
            </p>
          ) : requests.length === 0 ? (
            <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
              You haven't submitted any support requests yet.
            </p>
          ) : (
            <div className="space-y-2">
              {requests.map((item) => (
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
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-semibold text-gray-900">
                      {item.subject}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                        item.status === "resolved"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {item.status === "resolved" ? "Resolved" : "Pending"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    {item.messages?.length || 0} messages
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {selectedId && (
        <section className="content-card space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {conversation?.subject || "Support conversation"}
              </h2>
              <p className="text-sm text-gray-500">
                Conversation with Bonny Verify Admin
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="text-sm font-medium text-gray-600 hover:text-red-600"
            >
              Close
            </button>
          </div>

          {conversationQuery.isLoading ? (
            <p className="text-sm text-gray-500">Loading conversation...</p>
          ) : conversationQuery.isError ? (
            <p className="text-sm text-red-600">
              Could not load this conversation.
            </p>
          ) : (
            <>
              <div className="max-h-[450px] space-y-3 overflow-y-auto rounded-xl bg-gray-50 p-4">
                {messages.map((item, index) => {
                  const isAdmin = item.senderRole === "admin";

                  return (
                    <div
                      key={item._id || index}
                      className={`max-w-[85%] rounded-xl p-3 ${
                        isAdmin
                          ? "mr-auto border border-gray-200 bg-white"
                          : "ml-auto bg-red-600 text-white"
                      }`}
                    >
                      <p className="mb-1 text-xs font-semibold opacity-75">
                        {isAdmin ? "Bonny Verify Admin" : "You"}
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

              {conversation.status === "resolved" ? (
                <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
                  This support request has been resolved.
                </p>
              ) : (
                <form onSubmit={submitReply} className="space-y-3">
                  <textarea
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    rows={3}
                    maxLength={5000}
                    placeholder="Write your reply..."
                    className="w-full rounded-xl border border-gray-300 px-3 py-3 outline-none focus:border-red-500"
                    required
                  />
                  <button
                    type="submit"
                    disabled={replyMutation.isPending || !reply.trim()}
                    className="rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {replyMutation.isPending ? "Sending..." : "Send reply"}
                  </button>
                </form>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
