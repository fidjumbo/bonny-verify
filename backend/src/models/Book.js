import mongoose from "mongoose";
const pageSchema = new mongoose.Schema({
  order: { type: Number, required: true, min: 1 },
  title: { type: String, maxlength: 180, default: "" },
  text: { type: String, maxlength: 20000, default: "" },
  audioUrl: { type: String, default: "" },
  videoUrl: { type: String, default: "" },
  imageUrls: [{ type: String }]
}, { _id: true });
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180, index: true },
  description: { type: String, required: true, maxlength: 3000 },
  type: { type: String, enum: ["language", "history"], required: true, index: true },
  language: { type: String, default: "Ibani" },
  pages: { type: [pageSchema], default: [] },
  priceKobo: { type: Number, min: 0, default: 0 },
  status: { type: String, enum: ["draft", "published", "archived"], default: "draft", index: true },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  likesCount: { type: Number, default: 0, min: 0 },
  publishedAt: { type: Date, default: null }
}, { timestamps: true });
schema.index({ status: 1, type: 1, publishedAt: -1 });
schema.index({ title: "text", description: "text" });
export const Book = mongoose.model("Book", schema);
