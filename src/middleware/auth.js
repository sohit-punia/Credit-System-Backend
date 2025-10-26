
const User = require("../models/User");
const dotenv = require("dotenv");
dotenv.config();

const PLUGIN_API_KEY = process.env.PLUGIN_API_KEY;

async function pluginAuth(req, res, next) {
  const apiKey = req.header("x-plugin-key");
  if (!apiKey || apiKey !== PLUGIN_API_KEY) {
    return res.status(401).json({ message: "Invalid or missing plugin API key" });
  }
  // plugin will pass user info in headers
  req.pluginUser = {
    id: req.header("x-user-id") || null,
    name: req.header("x-user-name") || null,
  };
  return next();
}

// For admin routes, simple header-based admin key (for demo only)
function adminAuth(req, res, next) {
  const adminKey = req.header("x-admin-key");
  if (adminKey && adminKey === process.env.ADMIN_API_KEY) return next();
  return res.status(403).json({ message: "Admin key required" });
}

module.exports = { pluginAuth, adminAuth };
