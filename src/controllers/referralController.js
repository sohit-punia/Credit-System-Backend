const Referral = require("../models/Referral");
const User = require("../models/User");
const CreditTransaction = require("../models/CreditTransaction");
const AuditLog = require("../models/AuditLog");
const { scoreReferralEvent } = require("../utils/fraudDetector");
const mongoose = require("mongoose");

const MIN_ACTIVE_MINUTES = parseInt(process.env.MIN_ACTIVE_MINUTES || "10", 10);
const REFERRAL_CREDIT = parseInt(process.env.REFERRAL_CREDIT || "100", 10);

// Called when new user installs with referral code. Creates a pending referral record.
// plugin should call this on install with { referralCode, refereeFigmaId, meta:{ip,userAgent} }
async function createReferral(req, res, next) {
  try {
    const { referralCode, refereeFigmaId, meta } = req.body;
    if (!referralCode || !refereeFigmaId) return res.status(400).json({ message: "referralCode and refereeFigmaId required" });

    const referrer = await User.findOne({ referralCode });
    if (!referrer) return res.status(404).json({ message: "Invalid referral code" });

    // Prevent self-referral by figmaId
    if (referrer.figmaId === refereeFigmaId) {
      return res.status(400).json({ message: "Self-referral not allowed" });
    }

    // Avoid duplicate referrals for same referee
    const exists = await Referral.findOne({ refereeFigmaId, referralCode });
    if (exists) return res.status(200).json({ message: "Referral already recorded", referralId: exists._id });

    // create referral
    const referral = new Referral({
      referralCode,
      referrer: referrer._id,
      refereeFigmaId,
      meta
    });

    // update referrer records of ips / useragents for later fraud checks
    if (meta && meta.ip) {
      if (!referrer.ipAddresses.includes(meta.ip)) referrer.ipAddresses.push(meta.ip);
    }
    if (meta && meta.userAgent) {
      if (!referrer.userAgents.includes(meta.userAgent)) referrer.userAgents.push(meta.userAgent);
    }
    await referrer.save();
    await referral.save();

    await AuditLog.create({ event: "referral_created", details: { referralId: referral._id, referrer: referrer._id, refereeFigmaId } });

    res.status(201).json({ message: "Referral recorded", referralId: referral._id });
  } catch (err) {
    next(err);
  }
}

// Plugin should call this endpoint when referee has enough activity (e.g., after using plugin for X minutes).
// Body: { referralId, activeMinutes, meta }
async function validateReferral(req, res, next) {
  try {
    const { referralId, activeMinutes = 0, meta } = req.body;
    if (!referralId) return res.status(400).json({ message: "referralId required" });

    const referral = await Referral.findById(referralId);
    if (!referral) return res.status(404).json({ message: "Referral not found" });

    if (referral.status === "validated") return res.status(200).json({ message: "Already validated" });

    // update metrics
    referral.activeMinutes = activeMinutes;
    referral.meta = Object.assign({}, referral.meta || {}, meta || {});

    // basic fraud scoring
    const referrer = await User.findById(referral.referrer);
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const referralsThisMonth = await Referral.countDocuments({
      referrer: referrer._id,
      createdAt: { $gte: thisMonth }
    });

    const fraud = scoreReferralEvent({
      referrer,
      refereeMeta: referral.meta,
      referralsByReferrerThisMonth: referralsThisMonth,
      minCap: 50 // threshold for "many referrals" - tweak in prod
    });

    referral.fraudScore = fraud.score;
    referral.fraudFlags = fraud.flags;

    // if below required activeMinutes, decline
    if (activeMinutes < MIN_ACTIVE_MINUTES) {
      referral.status = "declined";
      await referral.save();
      await AuditLog.create({ event: "referral_declined", details: { referralId: referral._id, activeMinutes } });
      return res.status(200).json({ message: "Not enough activity to award credits", status: referral.status });
    }

    // if high fraud score, flag for manual review
    if (fraud.score >= 60) {
      referral.status = "flagged";
      await referral.save();
      await AuditLog.create({ event: "referral_flagged", details: { referralId: referral._id, fraud } });
      return res.status(200).json({ message: "Referral flagged for review", status: referral.status, fraud });
    }

    // All good: award credits
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      referral.status = "validated";
      referral.validatedAt = new Date();
      await referral.save({ session });

      // credit referrer
      referrer.credits += REFERRAL_CREDIT;
      referrer.referralsCount = (referrer.referralsCount || 0) + 1;
      await referrer.save({ session });

      // create transaction
      await CreditTransaction.create([{
        user: referrer._id,
        amount: REFERRAL_CREDIT,
        type: "credit",
        reason: "referral_reward",
        referral: referral._id
      }], { session });

      await AuditLog.create([{ event: "referral_validated", details: { referralId: referral._id } }], { session });

      await session.commitTransaction();
    } catch (err) {
      await session.abortTransaction();
      throw err;
    } finally {
      session.endSession();
    }

    res.json({ message: "Referral validated and credits awarded", creditAmount: REFERRAL_CREDIT });
  } catch (err) {
    next(err);
  }
}

module.exports = { createReferral, validateReferral };
