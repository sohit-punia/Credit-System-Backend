const mongoose = require("mongoose");

const AuditLogSchema = new mongoose.Schema({
  event: { type: String, required: true },
  details: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AuditLog", AuditLogSchema);
