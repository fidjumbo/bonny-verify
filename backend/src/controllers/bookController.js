
import { z } from "zod";
import { Book } from "../models/Book.js";
import { HttpError } from "../utils/httpError.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

const PLATFORM_ADMIN_EMAIL = "fidatemie@gmail.com";

function isPlatformAdmin(user) {
  return (
    ["admin", "superadmin"].includes(user?.role) &&
    user?.email?.trim().toLowerCase() === PLATFORM_ADMIN_EMAIL
  );
}

const languageEntrySchema = z.object({
  ibani: z.string().trim().min(1).max(500),
  english: z.string().trim().min(1).max(500),
});

const pageSchema = z.object({
  order: z.number().int().min(1),
  title: z.string().max(180).optional().default(""),
  contentType: z.enum(["text", "video"]).optional().default("text"),
  text: z.string().max(100000).optional().default(""),
  languageEntries: z.array(languageEntrySchema).max(500).optional().default([]),
  video: z.object({
    bucket: z.literal("language-history-media"),
    path: z.string().min(1).max(1024),
    durationSeconds: z.number().min(0).max(3600),
    sizeBytes: z.number().int().positive().max(2 * 1024 * 1024 * 1024),
    mimeType: z.string().max(100),
  }).optional(),
  audioUrl: z.string().url().max(2048).optional().or(z.literal("")).default(""),
  videoUrl: z.string().url().max(2048).optional().or(z.literal("")).default(""),
  imageUrls: z.array(z.string().url().max(2048)).max(10).optional().default([]),
});

const bookContentBaseSchema = z.object({
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().min(5).max(3000),
  type: z.enum(["language", "history"]),
  pages: z.array(pageSchema).max(200).default([]),
  priceKobo: z.number().int().min(0).max(100000000).default(0),
});

function validateBookContent(value, ctx) {
  if (
    value.type === "history" &&
    value.priceKobo !== undefined &&
    value.priceKobo !== 0
  ) {
    ctx.addIssue({
      code: "custom",
      message: "History books must be free",
      path: ["priceKobo"],
    });
  }

  if (value.pages) {
    const orders = value.pages.map((page) => page.order);

    if (new Set(orders).size !== orders.length) {
      ctx.addIssue({
        code: "custom",
        message: "Page order values must be unique",
        path: ["pages"],
      });
    }

    for (const page of value.pages) {
      if (page.contentType === "video" && !page.video) {
        ctx.addIssue({
          code: "custom",
          message: "A video page must contain an uploaded video.",
          path: ["pages"],
        });
      }
    }
  }
}

const bookContentSchema =
  bookContentBaseSchema.superRefine(validateBookContent);

const bookContentUpdateSchema =
  bookContentBaseSchema.partial().superRefine(validateBookContent);

const rejectSchema = z.object({
  reason: z.string().trim().min(5).max(2000),
});

function isOwner(book, user) {
  return book.creator.toString() === user.id.toString();
}

function snapshot(book) {
  return {
    title: book.title,
    description: book.description,
    type: book.type,
    pages: book.pages,
    publishedAt: new Date(),
  };
}

function validateSubmission(book) {
  if (!book.pages.length) {
    throw new HttpError(400, "Add at least one page before submitting.");
  }

  for (const page of book.pages) {
    if (page.contentType === "text") {
      const hasText = page.text.trim().length > 0;
      const hasEntries = page.languageEntries.length > 0;

      if (book.type === "language" && !hasEntries) {
        throw new HttpError(400, "Every language text page needs Ibani-English entries.");
      }

      if (book.type === "history" && !hasText) {
        throw new HttpError(400, "Every history text page needs content.");
      }
    }

    if (page.contentType === "video" && !page.video?.path) {
      throw new HttpError(400, "Every video page needs an uploaded video.");
    }
  }
}

export async function listBooks(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { status: "published" };

  if (req.query.type) filter.type = req.query.type;

  const search = req.query.search || req.query.q;
  if (search) filter.$text = { $search: String(search).slice(0, 100) };

  const [data, total] = await Promise.all([
    Book.find(filter)
      .select("-pages")
      .populate("creator", "firstName surname profilePictureUrl")
      .sort({ isOfficial: -1, publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Book.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function getBook(req, res) {
  const book = await Book.findById(req.params.id)
    .populate("creator", "firstName surname profilePictureUrl")
    .lean();

  if (!book) throw new HttpError(404, "Book not found");

  const owner = book.creator?._id?.toString() === req.user?.id?.toString();
  const admin = isPlatformAdmin(req.user);

  if (book.status !== "published" && !owner && !admin) {
    throw new HttpError(404, "Book not found");
  }

  if (
    book.type === "language" &&
    book.priceKobo > 0 &&
    !owner &&
    !admin
  ) {
    book.pages = [];
    book.accessRestricted = true;
  }

  res.json({ data: book });
}

export async function createBook(req, res) {
  const input = bookContentSchema.parse(req.body);
  const official = isPlatformAdmin(req.user);

  const book = await Book.create({
    ...input,
    creator: req.user.id,
    isOfficial: official,
    status: "draft",
  });

  res.status(201).json({ data: book });
}

export async function listMyBooks(req, res) {
  const { page, limit, skip } = getPagination(req.query);

  const filter = { creator: req.user.id };

  if (req.query.status) filter.status = req.query.status;

  const [data, total] = await Promise.all([
    Book.find(filter)
      .select("-pages")
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Book.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function updateBook(req, res) {
  const book = await Book.findById(req.params.id);

  if (!book || !isOwner(book, req.user)) {
    throw new HttpError(404, "Book not found");
  }

  if (["pending_review", "archived"].includes(book.status)) {
    throw new HttpError(409, "This book cannot be edited in its current status.");
  }

  const input = bookContentUpdateSchema.parse(req.body);

  Object.assign(book, input);

  if (book.status === "published") {
    book.status = "draft";
  }

  await book.save();

  res.json({ data: book });
}

export async function deleteBook(req, res) {
  const book = await Book.findById(req.params.id);

  if (!book || !isOwner(book, req.user)) {
    throw new HttpError(404, "Book not found");
  }

  if (book.status === "published" || book.status === "pending_review") {
    throw new HttpError(409, "Published or pending books cannot be deleted.");
  }

  await book.deleteOne();

  res.json({ message: "Book deleted successfully." });
}

export async function submitBook(req, res) {
  const book = await Book.findById(req.params.id);

  if (!book || !isOwner(book, req.user)) {
    throw new HttpError(404, "Book not found");
  }

  if (!["draft", "rejected"].includes(book.status)) {
    throw new HttpError(409, "This book cannot be submitted right now.");
  }

  validateSubmission(book);

  book.status = "pending_review";
  book.submittedAt = new Date();
  book.rejectionReason = "";

  await book.save();

  res.json({ data: book });
}

export async function listAdminBooks(req, res) {
  if (!isPlatformAdmin(req.user)) {
    throw new HttpError(403, "Admin access denied.");
  }

  const { page, limit, skip } = getPagination(req.query);

  const filter = { status: "pending_review" };

  const [data, total] = await Promise.all([
    Book.find(filter)
      .populate("creator", "firstName surname email profilePictureUrl")
      .sort({ submittedAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Book.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function approveBook(req, res) {
  if (!isPlatformAdmin(req.user)) {
    throw new HttpError(403, "Admin access denied.");
  }

  const book = await Book.findById(req.params.id);

  if (!book || book.status !== "pending_review") {
    throw new HttpError(404, "Pending book not found.");
  }

  book.publishedVersion = snapshot(book);
  book.status = "published";
  book.publishedAt = new Date();
  book.reviewedAt = new Date();
  book.reviewedBy = req.user.id;
  book.rejectionReason = "";

  await book.save();

  res.json({ data: book });
}

export async function rejectBook(req, res) {
  if (!isPlatformAdmin(req.user)) {
    throw new HttpError(403, "Admin access denied.");
  }

  const { reason } = rejectSchema.parse(req.body);
  const book = await Book.findById(req.params.id);

  if (!book || book.status !== "pending_review") {
    throw new HttpError(404, "Pending book not found.");
  }

  book.status = "rejected";
  book.rejectionReason = reason;
  book.reviewedAt = new Date();
  book.reviewedBy = req.user.id;

  await book.save();

  res.json({ data: book });
}
