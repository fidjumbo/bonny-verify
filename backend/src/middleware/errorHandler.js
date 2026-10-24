import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

export function notFound(req, res) {
  res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } });
}
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const isZod = err?.name === "ZodError";
  const status = err.statusCode || (isZod ? 400 :
    err.name === "ValidationError" ? 400 :
    err.name === "CastError" ? 400 :
    err.code === 11000 ? 409 : 500);
  const message = status >= 500 ? "An unexpected error occurred" :
    (isZod ? "Request validation failed" : err.message);
  logger.error({ err, method: req.method, path: req.originalUrl, status }, "Request failed");
  res.status(status).json({
    error: {
      code: err.code === 11000 ? "DUPLICATE_RESOURCE" : (isZod ? "VALIDATION_ERROR" : (err.name || "ERROR").toUpperCase()),
      message,
      ...(env.NODE_ENV !== "production" && (err.details || (isZod ? err.issues : null))
        ? { details: err.details || err.issues } : {})
    }
  });
}
