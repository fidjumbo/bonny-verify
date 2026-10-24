
import { Router } from "express";
import { requireAuth, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listJobs,
  getJob,
  createJob,
  applyToJob,
  listJobApplications,
  listMyApplications,
  updateJobApplicationStatus,
  listMyEmploymentRecords,
  listEmploymentRecords,
  endEmploymentRecord
} from "../controllers/jobController.js";

export const jobRoutes = Router();

jobRoutes.get("/", asyncHandler(listJobs));
jobRoutes.get("/applications/mine", requireAuth, asyncHandler(listMyApplications));
jobRoutes.get("/employment/mine", requireAuth, asyncHandler(listMyEmploymentRecords));

jobRoutes.get(
  "/employment",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(listEmploymentRecords)
);

jobRoutes.patch(
  "/employment/:recordId/end",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(endEmploymentRecord)
);

jobRoutes.patch(
  "/applications/:applicationId/status",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(updateJobApplicationStatus)
);

jobRoutes.get("/:id", asyncHandler(getJob));

jobRoutes.post(
  "/",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(createJob)
);

jobRoutes.post("/:id/applications", requireAuth, asyncHandler(applyToJob));

jobRoutes.get(
  "/:id/applications",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(listJobApplications)
);
