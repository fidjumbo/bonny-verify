import mongoose from "mongoose";

const schema = new mongoose.Schema({
  kind: {
    type: String,
    enum: ["compound", "jobType"],
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

schema.index({ kind: 1, name: 1 }, { unique: true });

export const Lookup = mongoose.model("Lookup", schema);
