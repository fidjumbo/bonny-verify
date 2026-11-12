import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    opportunity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Opportunity",
      required: true,
      index: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    answers: { type: mongoose.Schema.Types.Mixed, default: {} },
    attachmentUrls: [{ type: String }],
    status: {
      type: String,
      enum: ["submitted", "reviewing", "accepted", "rejected", "withdrawn"],
      default: "submitted",
      index: true,
    },
    reviewerNotes: { type: String, maxlength: 5000, default: "" },
  },
  { timestamps: true },
);
schema.index({ opportunity: 1, applicant: 1 }, { unique: true });
schema.index({ opportunity: 1, status: 1, createdAt: -1 });
export const OpportunityApplication = mongoose.model(
  "OpportunityApplication",
  schema,
);
