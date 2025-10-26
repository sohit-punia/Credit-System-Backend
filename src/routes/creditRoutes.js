const express = require("express");
const router = express.Router();
const { getBalance, redeemCredits } = require("../controllers/creditsController");
const { pluginAuth } = require("../middleware/auth");

router.get("/:userId", pluginAuth, getBalance);
router.post("/redeem", pluginAuth, redeemCredits);

module.exports = router;
