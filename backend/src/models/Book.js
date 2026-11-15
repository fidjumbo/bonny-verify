
import mongoose from "mongoose";

const languageEntrySchema = new mongoose.Schema(
  {
    ibani: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    english: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  { _id: true }
);

const videoSchema = new mongoose.Schema(
  {
    bucket: { type: String, default: "language-history-media" },
    path: { type: String, default: "" },
    durationSeconds: { type: Number, min: 0, default: 0 },
    sizeBytes: { type: Number, min: 0, default: 0 },
    mimeType: { type: String, default: "video/mp4" },
  },
  { _id: false }
);

const pageSchema = new mongoose.Schema(
  {
    order: { type: Number, required: true, min: 1 },
    title: { type: String, maxlength: 180, default: "" },

    contentType: {
      type: String,
      enum: ["text", "video"],
      default: "text",
    },

    text: { type: String, maxlength: 100000, default: "" },

    languageEntries: {
      type: [languageEntrySchema],
      default: [],
    },

    video: {
      type: videoSchema,
      default: undefined,
    },

    // Legacy fields retained for existing books.
    audioUrl: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    imageUrls: [{ type: String }],
  },
  { _id: true }
);

const publishedVersionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: {
      type: String,
      enum: ["language", "history"],
      required: true,
    },
    pages: { type: [pageSchema], default: [] },
    publishedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const schema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
      index: true,
    },

    description: {
      type: String,
      required: true,
      maxlength: 3000,
    },

    type: {
      type: String,
      enum: ["language", "history"],
      required: true,
      index: true,
    },

    language: { type: String, default: "Ibani" },

    pages: { type: [pageSchema], default: [] },

    priceKobo: { type: Number, min: 0, default: 0 },

    status: {
      type: String,
      enum: [
        "draft",
        "pending_review",
        "published",
        "rejected",
        "archived",
      ],
      default: "draft",
      index: true,
    },

    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    isOfficial: {
      type: Boolean,
      default: false,
      index: true,
    },

    publishedVersion: {
      type: publishedVersionSchema,
      default: undefined,
    },

    rejectionReason: {
      type: String,
      maxlength: 2000,
      default: "",
    },

    submittedAt: { type: Date, default: null },
    reviewedAt: { type: Date, default: null },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    likesCount: { type: Number, default: 0, min: 0 },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

schema.index({ status: 1, type: 1, publishedAt: -1 });
schema.index({ creator: 1, status: 1, updatedAt: -1 });
schema.index(
  { title: "text", description: "text" },
  { language_override: "textIndexLanguage" }
);

export const Book = mongoose.model("Book", schema);
