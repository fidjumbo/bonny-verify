import { HttpError } from "../utils/httpError.js";
export function requireOwnerOrRoles(ownerField, ...roles) {
  return (req, res, next) => {
    const resource = res.locals.resource;
    const ownerId = resource?.[ownerField]?.toString?.() ?? resource?.[ownerField];
    if (!req.user || (ownerId !== req.user.id && !roles.includes(req.user.role))) {
      return next(new HttpError(403, "You cannot access this resource"));
    }
    next();
  };
}
