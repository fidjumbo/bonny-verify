import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listBooks, getBook, createBook } from "../controllers/bookController.js";
export const bookRoutes = Router();
bookRoutes.get("/", asyncHandler(listBooks));
bookRoutes.get("/:id", asyncHandler(getBook));
bookRoutes.post("/", requireAuth, asyncHandler(createBook));
