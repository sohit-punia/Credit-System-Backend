require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const connectDB = require("./config/db");
const rateLimiter = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const referralRoutes = require("./routes/referralRoutes");
const creditRoutes = require("./routes/creditRoutes");
const adminRoutes = require("./routes/adminRoutes");
const debugRoutes = require("./routes/debugRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGODB_URI || "mongodb://localhost:27017/credit_system");

app.use(helmet());
app.use(express.json());
app.use(morgan("dev"));
app.use(rateLimiter);

// routes
app.use("/api/auth", authRoutes);
app.use("/api/referral", referralRoutes);
app.use("/api/credits", creditRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/debug", debugRoutes);

app.get("/", (req, res) => res.json({ message: "Credit System Backend" }));

// global error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
