const express = require("express");
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/task.controller");
const { protect, authorizeRoles } = require("../middleware/auth.middleware");

// Task routes
const router = express.Router();

router.use(protect, authorizeRoles("admin", "designer"));

router.route("/").get(getTasks).post(createTask);
router.route("/:id").get(getTaskById).put(updateTask).delete(deleteTask);

module.exports = router;
