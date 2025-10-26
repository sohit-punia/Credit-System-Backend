const express = require("express");
const router = express.Router();
const { createReferral, validateReferral } = require("../controllers/referralController");
const { pluginAuth } = require("../middleware/auth");

router.post("/create", pluginAuth, createReferral);
router.post("/validate", pluginAuth, validateReferral);

module.exports = router;
