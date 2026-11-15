import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requirePlatformAdmin } from "../middleware/requirePlatformAdmin.js";

import {
  createSupportRequest,
  listMySupportRequests,
  getMySupportConversation,
  replyToSupportConversation,
  listAllSupportRequests,
  resolveSupportRequest,
} from "../controllers/supportController.js";

export const supportRoutes = Router();

supportRoutes.use(requireAuth);

// User routes
supportRoutes.post("/", asyncHandler(createSupportRequest));
supportRoutes.get("/mine", asyncHandler(listMySupportRequests));
supportRoutes.get("/:id", asyncHandler(getMySupportConversation));
supportRoutes.post(
  "/:id/reply",
  asyncHandler(replyToSupportConversation)
);

// Admin routes
supportRoutes.get(
  "/admin/all",
  requirePlatformAdmin,
  asyncHandler(listAllSupportRequests)
);

supportRoutes.patch(
  "/admin/:id/resolve",
  requirePlatformAdmin,
  asyncHandler(resolveSupportRequest)
);
