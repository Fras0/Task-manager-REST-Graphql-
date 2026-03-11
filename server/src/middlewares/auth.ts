import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { getAuth } from "../authUtils.js";
import { logger } from "../utils/logger.js";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret";

/**
 * Authentication middleware to protect routes
 * Verifies JWT token and attaches user to request
 */
export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = getAuth(req);

    if (!user) {
      logger.warn(
        `❌ Unauthorized access attempt to ${req.method} ${req.originalUrl} from ${req.ip}`,
      );
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Authentication required",
      });
    }

    // Attach user to request
    (req as any).user = user;
    next();
  } catch (error: any) {
    logger.error(`Authentication error: ${error.message}`);
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid token",
    });
  }
};

/**
 * Optional authentication middleware
 * Attaches user if token is present but doesn't require it
 */
export const optionalAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const user = getAuth(req);
  if (user) {
    (req as any).user = user;
  }
  next();
};
