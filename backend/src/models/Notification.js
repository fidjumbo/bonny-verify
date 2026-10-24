import mongoose from "mongoose";
const schema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  type: { type: String, required: true, maxlength: 80 },
  title: { type: String, required: true, maxlength: 180 },
  message: { type: String, required: true, maxlength: 1000 },
  resourceType: { type: String, default: "" },
  resourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
  readAt: { type: Date, default: null, index: true }
}, { timestamps: true });
schema.index({ recipient: 1, createdAt: -1 });
export const Notification = mongoose.model("Notification", schema);
