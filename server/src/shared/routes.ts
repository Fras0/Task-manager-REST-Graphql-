import { Router } from "express";
import { userRoutes } from "../modules/users/index.js";
import { taskRoutes } from "../modules/tasks/index.js";

const router = Router();

// Mount module routes
router.use("/users", userRoutes);
router.use("/tasks", taskRoutes);

export default router;
