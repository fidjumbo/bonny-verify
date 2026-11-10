
import { Router } from "express";
import { requireAuth, allowRoles, allowJobOfficeAccess } from "../middleware/auth.js";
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
  endEmploymentRecord,
  listJobOfficeEmployedPeople,
  listJobOfficeUnemployedPeople,
  listJobOfficeApplications,
  updateJobOfficeEmploymentStatus,
   createJobOfficeApplication,
   listMyJobOfficeApplications,
    updateJobOfficeApplicationStatus,
    listManagerCreatedJobs,
deleteJob,
closeJob,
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

jobRoutes.patch(
  "/job-office/applications/:applicationId/status",
  requireAuth,
  allowJobOfficeAccess,
  asyncHandler(updateJobOfficeApplicationStatus)
);

jobRoutes.get(
  "/job-office/employed",
  requireAuth,
  allowJobOfficeAccess,
  asyncHandler(listJobOfficeEmployedPeople)
);

jobRoutes.get(
  "/job-office/unemployed",
  requireAuth,
  allowJobOfficeAccess,
  asyncHandler(listJobOfficeUnemployedPeople)
);

jobRoutes.patch(
  "/job-office/people/:userId/employment-status",
  requireAuth,
  allowJobOfficeAccess,
  asyncHandler(updateJobOfficeEmploymentStatus)
);

// Logged-in user's own Job Office application
jobRoutes.get(
  "/job-office/applications/mine",
  requireAuth,
  asyncHandler(listMyJobOfficeApplications)
);

jobRoutes.get(
  "/job-office/applications",
  requireAuth,
  allowJobOfficeAccess,
  asyncHandler(listJobOfficeApplications)
);

jobRoutes.post(
  "/job-office/applications",
  requireAuth,
  asyncHandler(createJobOfficeApplication)
);

// Jobs created by the logged-in manager
jobRoutes.get(
  "/manager/created",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(listManagerCreatedJobs)
);

// Close a job and preserve its application history
jobRoutes.patch(
  "/:id/close",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(closeJob)
);

// Delete a job only when it is safe to do so
jobRoutes.delete(
  "/:id",
  requireAuth,
  allowRoles("job_manager", "admin", "superadmin"),
  asyncHandler(deleteJob)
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
