import { Router } from "express";
import { TaskController } from "./task.controller.js";
import { authenticate } from "../../middlewares/auth.js";

const router = Router();

// All task routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks for the authenticated user
 * @access  Private
 */
router.get("/", TaskController.getTasks);

/**
 * @route   GET /api/tasks/count
 * @desc    Get task count
 * @access  Private
 */
router.get("/count", TaskController.getTaskCount);

/**
 * @route   GET /api/tasks/:id
 * @desc    Get a specific task by ID
 * @access  Private
 */
router.get("/:id", TaskController.getTask);

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private
 */
router.post("/", TaskController.createTask);

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update a task
 * @access  Private
 */
router.put("/:id", TaskController.updateTask);

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete a task
 * @access  Private
 */
router.delete("/:id", TaskController.deleteTask);

export default router;
