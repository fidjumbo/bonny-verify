import { Router } from "express";
import { requireAuth, allowRoles } from "../middleware/auth.js";
import { requirePlatformAdmin } from "../middleware/requirePlatformAdmin.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listAdminUsers,
  getChairmanAccount,
  updateChairmanAccount,
} from "../controllers/adminController.js";

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requirePlatformAdmin);

adminRoutes.get("/users", asyncHandler(listAdminUsers));

adminRoutes.get(
  "/chairman",
  asyncHandler(getChairmanAccount)
);

adminRoutes.patch(
  "/chairman",
  asyncHandler(updateChairmanAccount)
);