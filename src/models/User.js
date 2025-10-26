const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  figmaId: { type: String, required: true, unique: true }, // identifier from plugin / Figma
  name: { type: String },
  email: { type: String },
  referralCode: { type: String, index: true, unique: true },
  credits: { type: Number, default: 0 },
  referralsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  lastActiveAt: { type: Date },
  ipAddresses: [{ type: String }],
  userAgents: [{ type: String }]
});

module.exports = mongoose.model("User", UserSchema);
