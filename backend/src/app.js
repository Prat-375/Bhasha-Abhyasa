import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import levelRoutes from "./routes/levelRoutes.js";
import themeRoutes from "./routes/themeRoutes.js";
import practiceQuestionRoutes from "./routes/practiceQuestionRoutes.js";
import progressRoutes from "./routes/progressRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import sentenceCheckRoutes from "./routes/sentenceCheckRoutes.js";

import vocabRoutes from "./routes/vocabRoutes.js";
import grammarRoutes from "./routes/grammarRoutes.js";
import quizRoutes          from "./routes/quizRoutes.js";
import forgotPasswordRoutes from "./routes/forgotPasswordRoutes.js";
import { authLimiter, resetEmailLimiter } from "./middleware/rateLimit.js";

const app = express();

// The app always runs behind exactly one proxy (Render, or nginx in Docker). Trusting one hop makes
// req.ip the visitor's address instead of the proxy's; trusting more would let visitors fake it.
app.set("trust proxy", Number(process.env.TRUST_PROXY ?? 1));

const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.PRODUCTION_CLIENT_URL,
  process.env.DOCKER_CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Unknown origin: answer without CORS headers, so the browser blocks it. No error, no stack trace in the logs.
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Bhasha Abhyasa API is running" });
});

app.get("/api/health", async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ status: "error", db: "down" });
  }
  try {
    await mongoose.connection.db.admin().ping();
    res.status(200).json({ status: "ok", db: "up" });
  } catch {
    res.status(503).json({ status: "error", db: "down" });
  }
});

app.use("/api/auth", authLimiter);
app.use("/api/auth/forgot-password", resetEmailLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/levels", levelRoutes);
app.use("/api/themes", themeRoutes);
app.use("/api/practice-questions", practiceQuestionRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/vocab", vocabRoutes);
app.use("/api/grammar", grammarRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/auth", forgotPasswordRoutes);
app.use("/api/sentence", sentenceCheckRoutes);

export default app;
