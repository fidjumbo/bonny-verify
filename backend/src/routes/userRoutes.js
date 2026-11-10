import { Router } from "express";
import { updateMe, lookups, uploadMyProfilePicture, uploadMyCV, getMe, getUserById } from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadProfilePicture } from "../middleware/uploadProfilePicture.js";
import { uploadCV } from "../middleware/uploadCV.js";

export const userRoutes = Router();

userRoutes.get("/lookups", asyncHandler(lookups));
userRoutes.patch("/me", requireAuth, asyncHandler(updateMe));
userRoutes.post(
  "/me/profile-picture",
  requireAuth,
  uploadProfilePicture,
  asyncHandler(uploadMyProfilePicture)
);
userRoutes.post(
  "/me/cv",
  requireAuth,
  uploadCV,
  asyncHandler(uploadMyCV)
);
userRoutes.get("/me", requireAuth, asyncHandler(getMe));

userRoutes.get("/:id", requireAuth, asyncHandler(getUserById));
