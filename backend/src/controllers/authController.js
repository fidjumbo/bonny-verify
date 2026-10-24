import jwt from "jsonwebtoken";
import { z } from "zod";
import { User } from "../models/User.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  middleName: z.string().trim().max(80).optional().default(""),
  surname: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(30).optional().default(""),
  password: z.string().min(10).max(128),
  indigeneStatus: z.enum(["indigene", "non_indigene", "undisclosed"]).optional().default("undisclosed"),
  compound: z.string().trim().max(100).optional()
});
const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(128) });
function tokenFor(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES_IN, issuer: "bonny-verify" });
}
export async function register(req, res) {
  const input = registerSchema.parse(req.body);
  if (input.indigeneStatus !== "indigene" && input.compound) throw new HttpError(400, "Only users identifying as indigenes can select a compound");
  const exists = await User.exists({ email: input.email.toLowerCase(), deletedAt: null });
  if (exists) throw new HttpError(409, "An account with this email already exists");
  const passwordHash = await User.hashPassword(input.password);
  const user = await User.create({
    firstName: input.firstName, middleName: input.middleName, surname: input.surname,
    email: input.email.toLowerCase(), phone: input.phone, passwordHash,
    indigeneStatus: input.indigeneStatus, compound: input.indigeneStatus === "indigene" ? (input.compound || null) : null
  });
  res.status(201).json({ data: { user, accessToken: tokenFor(user), tokenType: "Bearer", expiresIn: env.JWT_ACCESS_EXPIRES_IN } });
}
export async function login(req, res) {
  const input = loginSchema.parse(req.body);
  const user = await User.findOne({ email: input.email.toLowerCase(), deletedAt: null }).select("+passwordHash");
  if (!user || !(await user.comparePassword(input.password))) throw new HttpError(401, "Invalid email or password");
  if (user.status !== "active") throw new HttpError(403, "Account is not active");
  res.json({ data: { user, accessToken: tokenFor(user), tokenType: "Bearer", expiresIn: env.JWT_ACCESS_EXPIRES_IN } });
}
export async function me(req, res) {
  res.json({ data: { user: req.user } });
}
