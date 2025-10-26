const mongoose = require("mongoose");

const CreditTransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["credit", "debit"], required: true },
  reason: { type: String },
  referral: { type: mongoose.Schema.Types.ObjectId, ref: "Referral" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("CreditTransaction", CreditTransactionSchema);
