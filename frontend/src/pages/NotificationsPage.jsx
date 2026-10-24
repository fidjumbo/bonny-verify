import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, Clock3 } from "lucide-react";
import { notificationApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function NotificationsPage() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["notifications"], queryFn: () => notificationApi.list({ page: 1, limit: 20 }) });
  const mutation = useMutation({ mutationFn: (id) => notificationApi.markRead(id), onSuccess: () => client.invalidateQueries({ queryKey: ["notifications"] }) });
  const body = unwrapData(query.data);
  const items = Array.isArray(body) ? body : body?.items || body?.notifications || [];
  return <div className="page-stack"><PageHeader eyebrow="UPDATES" title="Notifications" description="Important updates about your account and activity." />
    {query.isLoading ? <Loading label="Loading notifications..." /> : query.isError ? <Notice type="error">{getErrorMessage(query.error, "Unable to load notifications.")}</Notice> : items.length === 0 ? <EmptyState title="You're all caught up" description="New notifications will appear here." /> : <div className="notification-list">{items.map((item) => <article className={`notification-item ${item.readAt ? "notification-read" : ""}`} key={item._id || item.id}><span className="notification-icon"><Bell size={19} /></span><div className="notification-body"><h3>{item.title || "Notification"}</h3><p>{item.message || item.body || ""}</p><small><Clock3 size={13} /> {item.createdAt ? new Date(item.createdAt).toLocaleString() : "Recently"}</small></div>{!item.readAt && <button className="icon-button mark-read" title="Mark as read" onClick={() => mutation.mutate(item._id || item.id)}><Check size={17} /></button>}</article>)}</div>}
  </div>;
}