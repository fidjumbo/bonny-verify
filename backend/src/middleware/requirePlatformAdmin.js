
import { HttpError } from "../utils/httpError.js";

export function requirePlatformAdmin(req, res, next) {
  const authorizedEmail = process.env.PLATFORM_ADMIN_EMAIL
    ?.trim()
    .toLowerCase();

  const userEmail = req.user?.email?.trim().toLowerCase();

  const authorizedRole = ["admin", "superadmin"].includes(req.user?.role);

  if (
    !authorizedEmail ||
    userEmail !== authorizedEmail ||
    !authorizedRole
  ) {
    return next(
      new HttpError(403, "You are not authorized to access Admin.")
    );
  }

  next();
}
