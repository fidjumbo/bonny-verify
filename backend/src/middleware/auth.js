import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { HttpError } from "../utils/httpError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Authentication required");
  let payload;
  try { payload = jwt.verify(token, env.JWT_ACCESS_SECRET); }
  catch { throw new HttpError(401, "Invalid or expired access token"); }
  const user = await User.findById(payload.sub).select("_id email firstName surname role status indigeneStatus compound");
  if (!user || user.status !== "active") throw new HttpError(401, "Account unavailable");
  req.user = user;
  next();
});

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, "Insufficient permissions"));
    next();
  };
}
