import type { RequestHandler, Request, Response, NextFunction } from "express";

/**
 * Wraps an async route handler and forwards any thrown errors to Express's
 * error handling middleware. Without this wrapper, unhandled promise
 * rejections in route handlers may cause the process to crash or return
 * generic responses to the client. Use this helper around all async
 * route handlers to centralize error handling.
 *
 * Example usage:
 * ```ts
 * app.get('/api/example', asyncHandler(async (req, res) => {
 *   const result = await doWork();
 *   res.json(result);
 * }));
 * ```
 * @param handler The asynchronous route handler to wrap
 * @returns A RequestHandler that catches and forwards errors
 */
export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<any>,
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}