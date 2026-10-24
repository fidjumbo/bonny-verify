import { z } from "zod";
import { Book } from "../models/Book.js";
import { HttpError } from "../utils/httpError.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

const pageSchema = z.object({
  order: z.number().int().min(1),
  title: z.string().max(180).optional().default(""),
  text: z.string().max(20000).optional().default(""),
  audioUrl: z.string().url().max(2048).optional().or(z.literal("")).default(""),
  videoUrl: z.string().url().max(2048).optional().or(z.literal("")).default(""),
  imageUrls: z.array(z.string().url().max(2048)).max(10).optional().default([])
});
const createSchema = z.object({
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().min(5).max(3000),
  type: z.enum(["language", "history"]),
  pages: z.array(pageSchema).max(200).optional().default([]),
  priceKobo: z.number().int().min(0).max(100000000).optional().default(0),
  status: z.enum(["draft", "published"]).optional().default("draft")
}).superRefine((v, ctx) => {
  if (v.type === "history" && v.priceKobo !== 0) ctx.addIssue({ code: "custom", message: "History books must be free", path: ["priceKobo"] });
  const orders = v.pages.map((p) => p.order);
  if (new Set(orders).size !== orders.length) ctx.addIssue({ code: "custom", message: "Page order values must be unique", path: ["pages"] });
});
export async function listBooks(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { status: "published" };
  if (req.query.type) filter.type = req.query.type;
  if (req.query.q) filter.$text = { $search: String(req.query.q).slice(0, 100) };
  const [data, total] = await Promise.all([
    Book.find(filter).select("-pages").populate("creator", "firstName surname profilePictureUrl").sort({ publishedAt: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Book.countDocuments(filter)
  ]);
  res.json(paginatedResponse({ page, limit, total, data }));
}
export async function getBook(req, res) {
  const book = await Book.findById(req.params.id).populate("creator", "firstName surname profilePictureUrl").lean();
  if (!book || (book.status !== "published" && book.creator?._id?.toString() !== req.user?.id && !["admin", "superadmin"].includes(req.user?.role))) throw new HttpError(404, "Book not found");
  if (book.type === "language" && book.priceKobo > 0 && book.creator?._id?.toString() !== req.user?.id && !["admin", "superadmin"].includes(req.user?.role)) {
    // Paid-access enforcement must be completed with verified provider transactions before charging real users.
    book.pages = [];
    book.accessRestricted = true;
  }
  res.json({ data: book });
}
export async function createBook(req, res) {
  const input = createSchema.parse(req.body);
  const book = await Book.create({ ...input, creator: req.user.id, publishedAt: input.status === "published" ? new Date() : null });
  res.status(201).json({ data: book });
}
