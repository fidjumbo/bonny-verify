import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listNotifications, markNotificationRead } from "../controllers/notificationController.js";
export const notificationRoutes = Router();
notificationRoutes.use(requireAuth);
notificationRoutes.get("/", asyncHandler(listNotifications));
notificationRoutes.patch("/:id/read", asyncHandler(markNotificationRead));
