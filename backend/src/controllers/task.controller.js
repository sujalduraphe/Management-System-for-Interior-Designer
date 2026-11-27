const Task = require("../models/task.model");
const Project = require("../models/project.model");
const { pick, findAll, searchFilter, ensureRefExists } = require("../utils/queryHelpers");
const { logActivity } = require("../services/activity.service");

const TASK_FIELDS = ["project", "title", "description", "assignedTo", "status", "priority", "dueDate"];

const TASK_POPULATE = [
  { path: "project", select: "title status" },
  { path: "assignedTo", select: "name email" },
];

// GET /api/tasks
const getTasks = async (req, res) => {
  const filter = {
    ...searchFilter(req.query.search, ["title", "description"]),
    ...(req.query.project && { project: req.query.project }),
  };
  const result = await findAll(Task, filter, req.query, TASK_POPULATE);
  res.json(result);
};

// GET /api/tasks/:id
const getTaskById = async (req, res) => {
  const task = await Task.findById(req.params.id).populate(TASK_POPULATE);
  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }
  res.json({ data: task });
};

// POST /api/tasks
const createTask = async (req, res) => {
  const body = pick(req.body, TASK_FIELDS);
  if (!body.project) {
    res.status(400);
    throw new Error("Project is required");
  }
  await ensureRefExists(Project, body.project, res, "project");

  const task = await Task.create({ ...body, createdBy: req.user._id });
  await task.populate(TASK_POPULATE);
  logActivity(req, "created", "Task", task, task.title);
  res.status(201).json({ message: "Task created successfully", data: task });
};

// PUT /api/tasks/:id
const updateTask = async (req, res) => {
  const body = pick(req.body, TASK_FIELDS);
  await ensureRefExists(Project, body.project, res, "project");

  const task = await Task.findByIdAndUpdate(req.params.id, body, {
    returnDocument: "after",
    runValidators: true,
  }).populate(TASK_POPULATE);
  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }
  logActivity(req, "updated", "Task", task, task.title);
  res.json({ message: "Task updated successfully", data: task });
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }
  logActivity(req, "deleted", "Task", task, task.title);
  res.json({ message: "Task deleted successfully" });
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };
