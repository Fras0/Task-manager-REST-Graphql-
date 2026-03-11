import { query } from "../../config/database.js";
import { User, UserCreateInput } from "./user.types.js";

export class UserModel {
  static async findById(id: number): Promise<User | null> {
    const sql = "SELECT id, username, email, created_at FROM users WHERE id = $1";
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  }

  static async findByEmail(email: string): Promise<any | null> {
    const sql = "SELECT * FROM users WHERE email = $1";
    const result = await query(sql, [email]);
    return result.rows[0] || null;
  }

  static async create(data: UserCreateInput): Promise<User> {
    const sql = `
      INSERT INTO users (username, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, username, email, created_at
    `;
    const result = await query(sql, [data.username, data.email, data.passwordHash]);
    return result.rows[0];
  }

  static async count(): Promise<number> {
    const result = await query("SELECT COUNT(*) FROM users");
    return parseInt(result.rows[0].count);
  }
}
