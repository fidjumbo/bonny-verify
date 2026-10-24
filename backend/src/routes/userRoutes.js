import { Router } from "express";
import { updateMe, lookups } from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const userRoutes = Router();
userRoutes.get("/lookups", asyncHandler(lookups));
userRoutes.patch("/me", requireAuth, asyncHandler(updateMe));
