import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160, index: true },
  company: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, maxlength: 12000 },
  location: { type: String, trim: true, default: "Bonny Island" },
  department: { type: mongoose.Schema.Types.ObjectId, ref: "Department", index: true },
  requiredSkills: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
  eligibility: { indigeneOnly: { type: Boolean, default: false } },
  closingAt: { type: Date, default: null, index: true },
  status: { type: String, enum: ["draft", "published", "closed"], default: "published", index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  applicationCount: { type: Number, default: 0, min: 0 }
}, { timestamps: true });
schema.index({ status: 1, createdAt: -1 });
schema.index({ title: "text", company: "text", description: "text" });
export const Job = mongoose.model("Job", schema);
