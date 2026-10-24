import mongoose from "mongoose";
const schema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true, index: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  coverLetter: { type: String, maxlength: 5000, default: "" },
  cvUrl: { type: String, default: "" },
  status: { type: String, enum: ["submitted", "reviewing", "shortlisted", "contacted", "hired", "rejected", "withdrawn"], default: "submitted", index: true },
  managerNotes: { type: String, maxlength: 5000, default: "" },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
}, { timestamps: true });
schema.index({ job: 1, applicant: 1 }, { unique: true });
schema.index({ job: 1, status: 1, createdAt: -1 });
export const JobApplication = mongoose.model("JobApplication", schema);
