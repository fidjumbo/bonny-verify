import mongoose from "mongoose";
const fieldSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      match: /^[a-zA-Z][a-zA-Z0-9_]{0,49}$/,
    },
    label: { type: String, required: true, maxlength: 120 },

    type: {
      type: String,
      enum: ["name", "text", "phone", "textarea", "number", "image", "pdf"],
      required: true,
    },

    required: { type: Boolean, default: false },
    options: [{ type: String, maxlength: 120 }],
  },
  { _id: false },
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
    description: { type: String, required: true, maxlength: 12000 },
    category: {
      type: String,
      enum: ["scholarship", "grant", "fundraising", "empowerment", "other"],
      default: "other",
      index: true,
    },
    requirements: [{ type: String, maxlength: 500 }],
    applicationFields: { type: [fieldSchema], default: [] },
    attachmentsAllowed: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "published",
      index: true,
    },

    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
    deadline: { type: Date, default: null, index: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    likesCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);
schema.index({ status: 1, createdAt: -1 });
schema.index({ title: "text", description: "text" });
export const Opportunity = mongoose.model("Opportunity", schema);
