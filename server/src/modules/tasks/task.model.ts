import { query } from "../../config/database.js";
import { Task, TaskCreateInput, TaskUpdateInput } from "./task.types.js";

export class TaskModel {
  static async findById(id: number): Promise<Task | null> {
    const sql = "SELECT * FROM tasks WHERE id = $1";
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  }

  static async findByUserId(userId: number): Promise<Task[]> {
    const sql = "SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC";
    const result = await query(sql, [userId]);
    return result.rows;
  }

  static async create(data: TaskCreateInput): Promise<Task> {
    const sql = `
      INSERT INTO tasks (title, description, status, user_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const status = data.status || "PENDING";
    const result = await query(sql, [data.title, data.description, status, data.userId]);
    return result.rows[0];
  }

  static async update(id: number, data: TaskUpdateInput): Promise<Task | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(data.title);
    }
    if (data.description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(data.description);
    }
    if (data.status !== undefined) {
      updates.push(`status = $${paramCount++}`);
      values.push(data.status);
    }

    if (updates.length === 0) return null;

    values.push(id);
    const sql = `
      UPDATE tasks 
      SET ${updates.join(", ")}
      WHERE id = $${paramCount}
      RETURNING *
    `;
    
    const result = await query(sql, values);
    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const sql = "DELETE FROM tasks WHERE id = $1 RETURNING id";
    const result = await query(sql, [id]);
    return result.rows.length > 0;
  }

  static async count(): Promise<number> {
    const result = await query("SELECT COUNT(*) FROM tasks");
    return parseInt(result.rows[0].count);
  }
}
