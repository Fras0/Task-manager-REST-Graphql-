import { Request, Response, NextFunction } from "express";
import { UserModel } from "../modules/users/user.model.js";
import pool from "../config/database.js";

export const healthCheck = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userCount = await UserModel.count();
    const dbStatus = await pool.query("SELECT NOW()");
    
    res.json({
      success: true,
      status: "Online",
      timestamp: new Date().toISOString(),
      database: {
        status: "Connected",
        serverTime: dbStatus.rows[0].now,
      },
      stats: {
        userCount,
      },
    });
  } catch (error) {
    next(error);
  }
};
