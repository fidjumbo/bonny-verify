import mongoose from "mongoose";

const jobOfficeApplicationSchema = new mongoose.Schema(
  {
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    jobTypes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lookup",
        required: true,
      },
    ],

        cvUrl: {
      type: String,
      trim: true,
      required: true,
      maxlength: 2048,
    },

    cvPath: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2048,
    },

    status: {
      type: String,
      enum: [
        "submitted",
        "reviewing",
        "shortlisted",
        "contacted",
        "hired",
        "rejected",
      ],
      default: "submitted",
      index: true,
    },

    managerNotes: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

jobOfficeApplicationSchema.index({
  applicant: 1,
  createdAt: -1,
});

export const JobOfficeApplication = mongoose.model(
  "JobOfficeApplication",
  jobOfficeApplicationSchema
);