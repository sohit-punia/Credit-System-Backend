const mongoose = require("mongoose");

const ReferralSchema = new mongoose.Schema({
  referralCode: { type: String, required: true }, // code used
  referrer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  refereeFigmaId: { type: String, required: true },
  status: { type: String, enum: ["pending", "validated", "declined", "flagged"], default: "pending" },
  activeMinutes: { type: Number, default: 0 },
  meta: { // data plugin can send to help validation/fraud detection
    ip: String,
    userAgent: String,
    extra: mongoose.Schema.Types.Mixed
  },
  fraudScore: { type: Number, default: 0 },
  fraudFlags: [String],
  createdAt: { type: Date, default: Date.now },
  validatedAt: { type: Date }
});

module.exports = mongoose.model("Referral", ReferralSchema);
