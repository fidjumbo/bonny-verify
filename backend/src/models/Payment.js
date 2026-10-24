import mongoose from "mongoose";
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  provider: { type: String, required: true },
  providerReference: { type: String, required: true, unique: true },
  amountKobo: { type: Number, required: true, min: 1 },
  currency: { type: String, default: "NGN" },
  status: { type: String, enum: ["pending", "successful", "failed", "refunded"], default: "pending", index: true },
  verifiedAt: { type: Date, default: null }
}, { timestamps: true });
schema.index({ user: 1, book: 1, status: 1 });
export const Payment = mongoose.model("Payment", schema);
