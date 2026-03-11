import { Request, Response, NextFunction } from "express";
import { TaskService } from "./task.service.js";

export class TaskController {
  static async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { title, description } = req.body;
      const userId = (req as any).user.userId;
      const task = await TaskService.createTask(title, description, userId);
      res.status(201).json({
        success: true,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.userId;
      const tasks = await TaskService.getTasksByUser(userId);
      res.json({
        success: true,
        data: tasks,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTask(req: Request, res: Response, next: NextFunction) {
    try {
      const taskId = parseInt(req.params.id as string);
      const userId = (req as any).user.userId;
      const task = await TaskService.getTaskById(taskId, userId);
      res.json({
        success: true,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const taskId = parseInt(req.params.id as string);
      const userId = (req as any).user.userId;
      const { title, description, status } = req.body;
      const task = await TaskService.updateTask(taskId, userId, {
        title,
        description,
        status,
      });
      res.json({
        success: true,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const taskId = parseInt(req.params.id as string);
      const userId = (req as any).user.userId;
      const result = await TaskService.deleteTask(taskId, userId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTaskCount(req: Request, res: Response, next: NextFunction) {
    try {
      const count = await TaskService.getTaskCount();
      res.json({
        success: true,
        data: { total: count },
      });
    } catch (error) {
      next(error);
    }
  }
}
