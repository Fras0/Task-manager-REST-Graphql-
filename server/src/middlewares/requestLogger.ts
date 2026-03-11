import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";

/**
 * Middleware to log all incoming HTTP requests
 */
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const startTime = Date.now();

  // Log when response finishes
  res.on("finish", () => {
    // Skip logging GraphQL introspection queries
    if (req.originalUrl === "/graphql" && req.body?.operationName === "IntrospectionQuery") {
      return;
    }

    const duration = Date.now() - startTime;
    const user = (req as any).user;
    const userInfo = user ? `| User: ${user.email || user.id}` : "";

    logger.info(
      `${req.method} ${req.originalUrl} ${userInfo} | Status: ${res.statusCode} | ${duration}ms`,
    );
  });

  next();
};
