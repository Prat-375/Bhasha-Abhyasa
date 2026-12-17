import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import mongoose from "mongoose";
import userRoutes from "./routes/userRoutes.js";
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


dotenv.config();

const app = express();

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
      return callback(new Error("Not allowed by CORS"));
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

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/levels", levelRoutes);
app.use("/api/themes", themeRoutes);
app.use("/api/practice-questions", practiceQuestionRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/vocab", vocabRoutes);
app.use("/api/grammar", grammarRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/auth", forgotPasswordRoutes);
app.use("/api/sentence", sentenceCheckRoutes);


const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
  console.log(`[INFO] Server running on port ${PORT}`);
});
