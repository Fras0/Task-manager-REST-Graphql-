import { Router } from "express";
import { UserController } from "./user.controller.js";
import { authenticate } from "../../middlewares/auth.js";

const router = Router();

/**
 * @route   POST /api/users/register
 * @desc    Register a new user
 * @access  Public
 */
router.post("/register", UserController.register);

/**
 * @route   POST /api/users/login
 * @desc    Login user
 * @access  Public
 */
router.post("/login", UserController.login);

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get("/profile", authenticate, UserController.getProfile);

export default router;
