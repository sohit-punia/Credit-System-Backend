const { v4: uuidv4 } = require("uuid");

function generateReferralCode() {
  // short unique code: uuid first 8 chars + timestamp mod 1000
  return `${uuidv4().split("-")[0]}${Date.now().toString().slice(-4)}`.toUpperCase();
}

module.exports = generateReferralCode;
