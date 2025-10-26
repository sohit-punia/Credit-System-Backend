const express = require("express");
const router = express.Router();
const { listFlaggedReferrals, resolveReferral } = require("../controllers/adminController");
const { adminAuth } = require("../middleware/auth");

router.get("/flagged-referrals", adminAuth, listFlaggedReferrals);
router.post("/referrals/:referralId/resolve", adminAuth, resolveReferral);

module.exports = router;
