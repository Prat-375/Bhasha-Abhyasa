import express from "express";
import {
  getThemes,
  getThemeById,
} from "../controllers/themeController.js";

const router = express.Router();

router.get("/", getThemes);
router.get("/:id", getThemeById);

export default router;