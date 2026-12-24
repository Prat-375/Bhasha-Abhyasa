import express from "express";
import {
  getPracticeQuestions,
  getPracticeQuestionById,
} from "../controllers/practiceQuestionController.js";

const router = express.Router();

router.get("/", getPracticeQuestions);
router.get("/:id", getPracticeQuestionById);

export default router;