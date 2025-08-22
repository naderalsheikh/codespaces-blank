import type { Request, Response, NextFunction, RequestHandler } from "express";
import { storage } from "../storage";

/**
 * Middleware that ensures the authenticated user belongs to an organisation.
 *
 * Many API endpoints in this application operate on organisation scoped
 * resources. Fetching the user and checking the `organizationId` on
 * every route quickly becomes repetitive and error‑prone. This middleware
 * centralises that logic: it looks up the current user via the `user.claims.sub`
 * property (populated by the authentication middleware) and ensures they
 * have an associated organisation. If the user is missing or not part of
 * an organisation the request is rejected with an appropriate status code.
 *
 * Upon success the middleware stores the organisation id on `req` as
 * `orgId` so subsequent handlers do not need to fetch the user again.
 */
export const requireOrganization: RequestHandler = async (
  req: Request & { user?: any; orgId?: string },
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const user = await storage.getUser(userId);
    if (!user || !user.organizationId) {
      return res.status(403).json({ message: "No organization access" });
    }
    req.orgId = user.organizationId;
    return next();
  } catch (err) {
    return next(err);
  }
};