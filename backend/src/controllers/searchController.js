import { Job } from "../models/Job.js";
import { Opportunity } from "../models/Opportunity.js";
import { Book } from "../models/Book.js";
import { User } from "../models/User.js";
import { HttpError } from "../utils/httpError.js";

export async function search(req, res) {
  const q = String(req.query.q || "").trim();
  if (q.length < 2 || q.length > 100)
    throw new HttpError(
      400,
      "Search query must be between 2 and 100 characters",
    );
  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const [jobs, opportunities, books, users] = await Promise.all([
    Job.find({
      status: "published",
      $or: [{ title: regex }, { company: regex }],
    })
      .select("title company location createdAt")
      .limit(5)
      .lean(),
    Opportunity.find({
      status: "published",
      $or: [{ title: regex }, { category: regex }],
    })
      .select("title category createdAt")
      .limit(5)
      .lean(),
    Book.find({ status: "published", $or: [{ title: regex }, { type: regex }] })
      .select("title type creator createdAt")
      .limit(5)
      .lean(),
    User.find({
      status: "active",
      deletedAt: null,
      $or: [{ firstName: regex }, { surname: regex }],
    })
      .select("firstName surname profilePictureUrl")
      .limit(5)
      .lean(),
  ]);
  res.json({ data: { jobs, opportunities, books, users } });
}
