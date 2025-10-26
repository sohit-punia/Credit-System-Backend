const Referral = require("../models/Referral");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");

// Admin: list flagged referrals
async function listFlaggedReferrals(req, res, next) {
  try {
    const flagged = await Referral.find({ status: { $in: ["flagged"] } }).sort({ createdAt: -1 }).limit(200).populate("referrer", "figmaId name referralCode");
    res.json(flagged);
  } catch (err) {
    next(err);
  }
}

// Admin: resolve flagged referral (approve or decline)
async function resolveReferral(req, res, next) {
  try {
    const { referralId } = req.params;
    const { action } = req.body; // 'approve' or 'decline'
    if (!["approve", "decline"].includes(action)) return res.status(400).json({ message: "action must be 'approve' or 'decline'" });

    const referral = await Referral.findById(referralId);
    if (!referral) return res.status(404).json({ message: "Referral not found" });

    if (action === "decline") {
      referral.status = "declined";
      await referral.save();
      await AuditLog.create({ event: "admin_decline_referral", details: { referralId } });
      return res.json({ message: "Referral declined" });
    }

    // approve: award credits (idempotent check)
    if (referral.status === "validated") return res.json({ message: "Already validated" });

    // award credits to referrer
    const user = await User.findById(referral.referrer);
    if (!user) return res.status(404).json({ message: "Referrer not found" });

    user.credits += parseInt(process.env.REFERRAL_CREDIT || "100", 10);
    await user.save();

    referral.status = "validated";
    referral.validatedAt = new Date();
    await referral.save();

    await AuditLog.create({ event: "admin_approved_referral", details: { referralId } });

    return res.json({ message: "Referral approved and credits awarded" });
  } catch (err) {
    next(err);
  }
}

module.exports = { listFlaggedReferrals, resolveReferral };
