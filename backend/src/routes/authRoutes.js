import { Router } from "express";
import {
  register,
  login,
  me,
  verifyEmail,
  refreshToken,
  logout
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const authRoutes = Router();

authRoutes.post("/register", asyncHandler(register));
authRoutes.get("/verify-email", asyncHandler(verifyEmail));
authRoutes.post("/login", asyncHandler(login));
authRoutes.post("/refresh", asyncHandler(refreshToken));
authRoutes.post("/logout", asyncHandler(logout));
authRoutes.get("/me", requireAuth, asyncHandler(me));