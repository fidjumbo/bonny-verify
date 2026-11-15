import mongoose from "mongoose";
import { SupportConversation } from "../models/SupportConversation.js";
import { HttpError } from "../utils/httpError.js";

const isAdmin = (user) =>
  ["admin", "superadmin"].includes(user?.role);

export async function createSupportRequest(req, res) {
  const { subject, message } = req.body;

  if (
    typeof subject !== "string" ||
    !subject.trim() ||
    typeof message !== "string" ||
    !message.trim()
  ) {
    throw new HttpError(400, "Subject and message are required.");
  }

  const conversation = await SupportConversation.create({
    user: req.user.id,
    subject: subject.trim(),
    messages: [
      {
        sender: req.user.id,
        senderRole: "user",
        message: message.trim(),
      },
    ],
    lastMessageAt: new Date(),
  });

  res.status(201).json({
    data: conversation,
    message: "Support request submitted successfully.",
  });
}

export async function listMySupportRequests(req, res) {
  const conversations = await SupportConversation.find({
    user: req.user.id,
  })
    .sort({ lastMessageAt: -1 })
    .select("-messages");

  res.json({ data: conversations });
}

export async function getMySupportConversation(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new HttpError(400, "Invalid support request ID.");
  }

  const conversation = await SupportConversation.findOne({
    _id: req.params.id,
    user: req.user.id,
  }).populate("messages.sender", "firstName surname profilePictureUrl role");

  if (!conversation) {
    throw new HttpError(404, "Support conversation not found.");
  }

  res.json({ data: conversation });
}

export async function replyToSupportConversation(req, res) {
  if (
  isAdmin(req.user) &&
  req.user.email?.toLowerCase() !==
    process.env.PLATFORM_ADMIN_EMAIL?.trim().toLowerCase()
) {
  throw new HttpError(403, "You are not authorized to reply as Admin.");
}

  const { message } = req.body;

  if (typeof message !== "string" || !message.trim()) {
    throw new HttpError(400, "Message is required.");
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new HttpError(400, "Invalid support request ID.");
  }

  const filter = isAdmin(req.user)
    ? { _id: req.params.id }
    : { _id: req.params.id, user: req.user.id };

  const conversation = await SupportConversation.findOne(filter);

  if (!conversation) {
    throw new HttpError(404, "Support conversation not found.");
  }

  if (conversation.status === "resolved") {
    throw new HttpError(
      400,
      "This support conversation has been resolved."
    );
  }

  conversation.messages.push({
    sender: req.user.id,
    senderRole: isAdmin(req.user) ? "admin" : "user",
    message: message.trim(),
  });

  conversation.lastMessageAt = new Date();
  await conversation.save();

  res.json({
    data: conversation,
    message: "Reply sent successfully.",
  });
}

export async function listAllSupportRequests(req, res) {
  if (!isAdmin(req.user)) {
    throw new HttpError(403, "Admin access required.");
  }

  const { status } = req.query;
  const filter = {};

  if (["pending", "resolved"].includes(status)) {
    filter.status = status;
  }

  const conversations = await SupportConversation.find(filter)
    .populate("user", "firstName surname email profilePictureUrl")
    .sort({ lastMessageAt: -1 });

  res.json({ data: conversations });
}

export async function resolveSupportRequest(req, res) {
  if (!isAdmin(req.user)) {
    throw new HttpError(403, "Admin access required.");
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new HttpError(400, "Invalid support request ID.");
  }

  const conversation = await SupportConversation.findByIdAndUpdate(
    req.params.id,
    { status: "resolved" },
    { new: true }
  );

  if (!conversation) {
    throw new HttpError(404, "Support conversation not found.");
  }

  res.json({
    data: conversation,
    message: "Support request marked as resolved.",
  });
}
