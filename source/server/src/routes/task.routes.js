import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTasks,
  getTaskStats,
  toggleTask,
  updateTask,
} from "../controllers/task.controller.js";

const router = Router();

// ⚠️ Bắt buộc đặt /stats TRƯỚC /:id để Express không hiểu nhầm "stats" là một :id
router.get("/stats", getTaskStats);

router.get("/", getTasks);
router.post("/", createTask);
router.put("/:id", updateTask);
router.patch("/:id/toggle", toggleTask);
router.delete("/:id", deleteTask);

export default router;
