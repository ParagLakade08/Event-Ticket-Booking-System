import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { query } from "../config/db.js";

const router = Router();
const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
});
const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

router.post("/register", async (req, res, next) => {
  try {
    res.status(201).json({ success: true, user: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
  } catch (error) {
    next(error);
  }
});

export default router;
