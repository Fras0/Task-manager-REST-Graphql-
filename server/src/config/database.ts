import { Pool } from "pg";
import { logger } from "../utils/logger.js";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Keep only critical error handler
pool.on("error", (err) => {
  logger.error("❌ Unexpected database error:", err);
  process.exit(-1);
});

/**
 * Test database connection on startup
 */
export const testConnection = async (): Promise<void> => {
  try {
    const client = await pool.connect();
    await client.query("SELECT NOW()");
    client.release();
  } catch (error: any) {
    throw new Error(`Failed to connect to database: ${error.message}`);
  }
};

export const query = (text: string, params?: any[]) => {
  return pool.query(text, params);
};

export default pool;
