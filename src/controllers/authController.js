const User = require("../models/User");
const generateReferralCode = require("../utils/generateReferralCode");
const AuditLog = require("../models/AuditLog");

// Register or get existing user (called by plugin when user installs or opens plugin)
async function registerOrGetUser(req, res, next) {
  try {
    // plugin should send figmaId in header or body
    const figmaId = req.pluginUser.id || req.body.figmaId;
    const name = req.pluginUser.name || req.body.name;
    const email = req.body.email;

    if (!figmaId) return res.status(400).json({ message: "figmaId required (x-user-id)" });

    let user = await User.findOne({ figmaId });

    if (!user) {
      const referralCode = generateReferralCode();
      user = new User({ figmaId, name, email, referralCode });
      await user.save();
      await AuditLog.create({ event: "user_registered", details: { figmaId, referralCode } });
    } else {
      // update name/email if provided
      if (name) user.name = name;
      if (email) user.email = email;
      await user.save();
    }

    res.json({
      userId: user._id,
      figmaId: user.figmaId,
      referralCode: user.referralCode,
      credits: user.credits
    });
  } catch (err) {
    next(err);
  }
}

// Get user by id
async function getUser(req, res, next) {
  try {
    const id = req.params.id;
    const user = await User.findById(id).lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(user);
  } catch (err) {
    next(err);
  }
}

module.exports = { registerOrGetUser, getUser };
