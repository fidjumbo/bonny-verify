
import { Router } from "express";
import { requireAuth, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createComplaint,
  listMyComplaints,
  listAllComplaints,
  updateComplaint
} from "../controllers/complaintController.js";

export const complaintRoutes = Router();

complaintRoutes.post("/", requireAuth, asyncHandler(createComplaint));

complaintRoutes.get("/mine", requireAuth, asyncHandler(listMyComplaints));

complaintRoutes.get(
  "/",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(listAllComplaints)
);

complaintRoutes.patch(
  "/:complaintId",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(updateComplaint)
);
