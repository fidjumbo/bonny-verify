import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { search } from "../controllers/searchController.js";
export const searchRoutes = Router();
searchRoutes.get("/", asyncHandler(search));
