
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listOpportunities,
  createOpportunity,
  applyToOpportunity,
  listOpportunityApplications,
  getOpportunityDetail,
  listMyOpportunities,
  updateOpportunityApplicationStatus,
  deleteOpportunity,
} from "../controllers/opportunityController.js";
import { uploadOpportunityFiles } from "../middleware/uploadOpportunityFiles.js";

export const opportunityRoutes = Router();

opportunityRoutes.delete(
  "/:id",
  requireAuth,
  asyncHandler(deleteOpportunity)
);

opportunityRoutes.get("/", asyncHandler(listOpportunities));

opportunityRoutes.get(
  "/mine",
  requireAuth,
  asyncHandler(listMyOpportunities)
);

opportunityRoutes.get(
  "/:id/applications",
  requireAuth,
  asyncHandler(listOpportunityApplications)
);

opportunityRoutes.patch(
  "/applications/:applicationId/status",
  requireAuth,
  asyncHandler(updateOpportunityApplicationStatus)
);

opportunityRoutes.post("/", requireAuth, asyncHandler(createOpportunity));

opportunityRoutes.post(
  "/:id/applications",
  requireAuth,
  uploadOpportunityFiles,
  asyncHandler(applyToOpportunity)
);

opportunityRoutes.get(
  "/:id",
  requireAuth,
  asyncHandler(getOpportunityDetail)
);
