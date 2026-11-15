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
  const user = await User.findById(payload.sub).select(
  "_id email firstName surname role jobOfficePosition status indigeneStatus compound  profilePictureUrl"
);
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

export function allowJobOfficeAccess(req, res, next) {
  const isJobManager =
    req.user?.role === "job_manager" &&
    ["chairman", "sub_manager"].includes(req.user?.jobOfficePosition);

  if (!isJobManager) {
    return next(new HttpError(403, "Job Office access required"));
  }

  next();
}

export function allowJobOfficeChairman(req, res, next) {
  const isChairman =
    req.user?.role === "job_manager" &&
    req.user?.jobOfficePosition === "chairman";

  if (!isChairman) {
    return next(new HttpError(403, "Chairman permission required"));
  }

  next();
}
