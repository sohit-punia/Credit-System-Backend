const rateLimit = require("express-rate-limit");
const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || "60000", 10);

const limiter = rateLimit({
  windowMs,
  max: parseInt(process.env.RATE_LIMIT_MAX || "100", 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many requests, slow down"
});

module.exports = limiter;
