const express = require("express");
const router = express.Router();
const { registerOrGetUser, getUser } = require("../controllers/authController");
const { pluginAuth } = require("../middleware/auth");

router.post("/register", pluginAuth, registerOrGetUser);
router.get("/:id", getUser);

module.exports = router;
