import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  allowJobOfficeChairman,
} from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import {
  createSubManager,
  listSubManagers,
  deactivateSubManager,
} from "../controllers/jobOfficeManagerController.js";

export const jobOfficeManagerRoutes = Router();

jobOfficeManagerRoutes.use(requireAuth, allowJobOfficeChairman);

jobOfficeManagerRoutes.post(
  "/sub-managers",
  asyncHandler(createSubManager),
);

jobOfficeManagerRoutes.get(
  "/sub-managers",
  asyncHandler(listSubManagers),
);

jobOfficeManagerRoutes.patch(
  "/sub-managers/:id/deactivate",
  asyncHandler(deactivateSubManager),
);