import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true, maxlength: 80 },
  middleName: { type: String, trim: true, maxlength: 80, default: "" },
  surname: { type: String, required: true, trim: true, maxlength: 80 },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },

  phone: { type: String, trim: true, maxlength: 30, default: "" },

  dateOfBirth: { type: Date, required: true },

  employmentStatus: {
  type: String,
  enum: ["employed", "self-employed", "unemployed",],
  required: true
},

  passwordHash: { type: String, required: true, select: false },

  refreshTokenHash: {
  type: String,
  default: undefined,
  select: false,
},

  profilePictureUrl: { type: String, default: "" },
  profilePicturePath: { type: String, default: "" },
  bio: { type: String, maxlength: 500, default: "" },

  role: {
    type: String,
    enum: ["user", "opportunity_manager", "job_manager", "admin", "superadmin"],
    default: "user",
    index: true
  },

  // Job Office hierarchy: chairman or sub-manager
  jobOfficePosition: {
    type: String,
    enum: ["chairman", "sub_manager"],
    default: null,
    index: true
  },
  status: {
    type: String,
    enum: ["active", "suspended", "pending"],
    default: "pending",
    index: true
  },

 emailVerifiedAt: {
  type: Date,
  default: null
},

emailVerificationTokenHash: {
  type: String,
  select: false,
  default: undefined
},


passwordResetTokenHash: {
  type: String,
  select: false,
  default: undefined
},

passwordResetExpiresAt: {
  type: Date,
  select: false,
  default: undefined
},


emailVerificationExpiresAt: {
  type: Date,
  select: false,
  default: undefined
},

// Stores the hash of a token that has already verified the account.
// This makes repeated verification requests safe.
emailVerificationConsumedTokenHash: {
  type: String,
  select: false,
  default: undefined
},

  indigeneStatus: {
    type: String,
    enum: ["indigene", "non_indigene", "undisclosed"],
    default: "undisclosed",
    index: true
  },

  compound: { type: String, trim: true, default: null, index: true },

  jobTypes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lookup" }],

  employmentProfile: {
  cvUrl: { type: String, default: "" },
  cvPath: { type: String, default: "" },

  experienceYears: {
    type: Number,
    min: 0,
    max: 80,
    default: 0
  },

    qualifications: [
    {
      institution: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
      },
      fieldOfStudy: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
      },
      year: {
        type: Number,
        min: 1900,
        max: new Date().getFullYear() + 1,
      },
    },
  ],

  education: [
  {
    qualification: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    fieldOfStudy: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
  },
],
},

  deletedAt: { type: Date, default: null }
}, {
  timestamps: true,
  toJSON: {
    transform(_doc, ret) {
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    }
  }
});

userSchema.index({ surname: 1, firstName: 1 });

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.passwordHash);
};

userSchema.statics.hashPassword = function (password) {
  return bcrypt.hash(password, env.BCRYPT_ROUNDS);
};

export const User = mongoose.model("User", userSchema);