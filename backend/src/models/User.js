import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true, maxlength: 80 },
  middleName: { type: String, trim: true, maxlength: 80, default: "" },
  surname: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  phone: { type: String, trim: true, maxlength: 30, default: "" },
  passwordHash: { type: String, required: true, select: false },
  profilePictureUrl: { type: String, default: "" },
  bio: { type: String, maxlength: 500, default: "" },
  role: { type: String, enum: ["user", "opportunity_manager", "job_manager", "admin", "superadmin"], default: "user", index: true },
  status: { type: String, enum: ["active", "suspended", "pending"], default: "active", index: true },
  emailVerifiedAt: { type: Date, default: null },
  indigeneStatus: { type: String, enum: ["indigene", "non_indigene", "undisclosed"], default: "undisclosed", index: true },
  compound: { type: String, trim: true, default: null, index: true },
  skills: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
  departments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Department" }],
  employmentProfile: {
    cvUrl: { type: String, default: "" },
    experienceYears: { type: Number, min: 0, max: 80, default: 0 },
    certificates: [{ name: String, fileUrl: String, issuedBy: String, year: Number }]
  },
  deletedAt: { type: Date, default: null }
}, { timestamps: true, toJSON: { transform(_doc, ret) { delete ret.passwordHash; delete ret.__v; return ret; } } });

userSchema.index({ surname: 1, firstName: 1 });
userSchema.methods.comparePassword = function (candidate) { return bcrypt.compare(candidate, this.passwordHash); };
userSchema.statics.hashPassword = function (password) { return bcrypt.hash(password, env.BCRYPT_ROUNDS); };
export const User = mongoose.model("User", userSchema);
