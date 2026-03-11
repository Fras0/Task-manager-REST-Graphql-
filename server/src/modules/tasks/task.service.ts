import { TaskModel } from "./task.model.js";
import { ValidationError, NotFoundError, UnauthorizedError } from "../../errors/AppError.js";
import { TaskUpdateInput } from "./task.types.js";

export class TaskService {
  static async createTask(title: string, description: string, userId: number) {
    if (!title || title.trim().length === 0) {
      throw new ValidationError("Task title is required");
    }

    const task = await TaskModel.create({
      title,
      description: description || "",
      userId,
    });
    return task;
  }

  static async getTaskById(taskId: number, requestingUserId: number) {
    const task = await TaskModel.findById(taskId);
    
    if (!task) {
      throw new NotFoundError("Task not found");
    }

    // Check ownership
    if (task.user_id !== requestingUserId) {
      throw new UnauthorizedError("You don't have permission to view this task");
    }

    return task;
  }

  static async getTasksByUser(userId: number) {
    const tasks = await TaskModel.findByUserId(userId);
    return tasks;
  }

  static async updateTask(
    taskId: number,
    userId: number,
    updates: TaskUpdateInput
  ) {
    const task = await TaskModel.findById(taskId);
    
    if (!task) {
      throw new NotFoundError("Task not found");
    }

    // Check ownership
    if (task.user_id !== userId) {
      throw new UnauthorizedError("You don't have permission to update this task");
    }

    // Validate status if provided
    if (updates.status) {
      const validStatuses = ["PENDING", "IN_PROGRESS", "COMPLETED"];
      if (!validStatuses.includes(updates.status)) {
        throw new ValidationError(`Status must be one of: ${validStatuses.join(", ")}`);
      }
    }

    const updatedTask = await TaskModel.update(taskId, updates);
    return updatedTask;
  }

  static async deleteTask(taskId: number, userId: number) {
    const task = await TaskModel.findById(taskId);
    
    if (!task) {
      throw new NotFoundError("Task not found");
    }

    // Check ownership
    if (task.user_id !== userId) {
      throw new UnauthorizedError("You don't have permission to delete this task");
    }

    await TaskModel.delete(taskId);
    return { message: "Task deleted successfully" };
  }

  static async getTaskCount() {
    return await TaskModel.count();
  }
}
