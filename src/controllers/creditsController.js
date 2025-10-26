const User = require("../models/User");
const CreditTransaction = require("../models/CreditTransaction");
const AuditLog = require("../models/AuditLog");
const Referral = require("../models/Referral");

// Get balance + transactions
async function getBalance(req, res, next) {
  try {
    const userId = req.params.userId;
    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const txs = await CreditTransaction.find({ user: user._id }).sort({ createdAt: -1 }).limit(100).lean();
    res.json({ credits: user.credits, transactions: txs });
  } catch (err) {
    next(err);
  }
}

// Redeem credits for a plugin feature (reduces credits and logs)
// Body: { userId, amount, featureId }
async function redeemCredits(req, res, next) {
  try {
    const { userId, amount, featureId } = req.body;
    if (!userId || !amount) return res.status(400).json({ message: "userId and amount required" });
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.credits < amount) return res.status(400).json({ message: "Insufficient credits" });

    user.credits -= amount;
    await user.save();

    await CreditTransaction.create({
      user: user._id,
      amount,
      type: "debit",
      reason: `redeem:${featureId || "unknown"}`
    });

    await AuditLog.create({ event: "credits_redeemed", details: { userId: user._id, amount, featureId } });

    res.json({ message: "Redeemed", creditsLeft: user.credits });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBalance, redeemCredits };
