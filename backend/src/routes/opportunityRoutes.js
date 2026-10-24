import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listOpportunities, createOpportunity, applyToOpportunity, listOpportunityApplications } from "../controllers/opportunityController.js";
export const opportunityRoutes = Router();
opportunityRoutes.get("/", asyncHandler(listOpportunities));
opportunityRoutes.post("/", requireAuth, asyncHandler(createOpportunity));
opportunityRoutes.post("/:id/applications", requireAuth, asyncHandler(applyToOpportunity));
opportunityRoutes.get("/:id/applications", requireAuth, asyncHandler(listOpportunityApplications));
