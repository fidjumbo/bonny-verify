import { Notification } from "../models/Notification.js";
import { HttpError } from "../utils/httpError.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

export async function listNotifications(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { recipient: req.user.id };
  const [data, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ ...filter, readAt: null })
  ]);
  res.json({ ...paginatedResponse({ page, limit, total, data }), unreadCount });
}
export async function markNotificationRead(req, res) {
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user.id }, { $set: { readAt: new Date() } }, { new: true });
  if (!notification) throw new HttpError(404, "Notification not found");
  res.json({ data: notification });
}
