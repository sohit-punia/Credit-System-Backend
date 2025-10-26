// src/config/db.js
const mongoose = require("mongoose");

async function connectDB(uri) {
  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log("✅ MongoDB connected");
    // Useful debug info:
    console.log("DB name:", mongoose.connection.name);
    console.log("DB hosts:", mongoose.connection.host || mongoose.connection.client.s.url);
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
