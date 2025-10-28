const express = require("express");
const router = express.Router();
const User = require("../models/User");

router.get("/user-by-id/:id", async (req, res) => {
  try {
    const u = await User.findById(req.params.id).lean();
    if (!u) return res.status(404).json({ message: "not found" });

    const code = u.referralCode || "";
    // produce char codes for inspection
    const charCodes = Array.from(code).map(ch => ch.charCodeAt(0));
    res.json({
      _id: u._id,
      referralCode_raw: code,
      referralCode_trimmed: code.trim(),
      length_raw: code.length,
      length_trimmed: code.trim().length,
      charCodes
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
