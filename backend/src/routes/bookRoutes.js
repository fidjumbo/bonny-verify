
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import {
  listBooks,
  getBook,
  createBook,
  listMyBooks,
  updateBook,
  deleteBook,
  submitBook,
  listAdminBooks,
  approveBook,
  rejectBook,
} from "../controllers/bookController.js";

export const bookRoutes = Router();

// Public book library
bookRoutes.get("/", asyncHandler(listBooks));

// All routes below require authentication
bookRoutes.use(requireAuth);

// User book management
bookRoutes.get("/mine", asyncHandler(listMyBooks));
bookRoutes.post("/", asyncHandler(createBook));
bookRoutes.patch("/:id", asyncHandler(updateBook));
bookRoutes.delete("/:id", asyncHandler(deleteBook));
bookRoutes.post("/:id/submit", asyncHandler(submitBook));

// Admin book review
bookRoutes.get("/admin/pending", asyncHandler(listAdminBooks));
bookRoutes.post("/:id/approve", asyncHandler(approveBook));
bookRoutes.post("/:id/reject", asyncHandler(rejectBook));

// Individual book details
bookRoutes.get("/:id", asyncHandler(getBook));
