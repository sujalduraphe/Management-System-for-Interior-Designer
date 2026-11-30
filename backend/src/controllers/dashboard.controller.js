const Client = require("../models/client.model");
const Project = require("../models/project.model");
const Task = require("../models/task.model");
const ActivityLog = require("../models/activityLog.model");
const Expense = require("../models/expense.model");

const ACTIVE_STATUSES = ["design", "approved", "in_progress"];

const getChartData = async () => {
  const [statusCounts, activeProjects] = await Promise.all([
    Project.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Project.find({ status: { $in: ACTIVE_STATUSES } }).sort("-createdAt").limit(6).select("title budget"),
  ]);

  const spentByProject = await Expense.aggregate([
    { $match: { project: { $in: activeProjects.map((p) => p._id) } } },
    { $group: { _id: "$project", spent: { $sum: "$amount" } } },
  ]);
  const budgetVsSpent = activeProjects.map((p) => ({
    project: p.title,
    budget: p.budget || 0,
    spent: spentByProject.find((s) => String(s._id) === String(p._id))?.spent || 0,
  }));

  const projectsByStatus = statusCounts.map((s) => ({ status: s._id, count: s.count }));

  return { projectsByStatus, budgetVsSpent };
};

// GET /api/dashboard
const getDashboard = async (req, res) => {
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [clientCount, projectCount, activeProjectCount, openTaskCount, overdueTaskCount, dueTasks, recentActivity] =
    await Promise.all([
      Client.countDocuments(),
      Project.countDocuments(),
      Project.countDocuments({ status: { $in: ACTIVE_STATUSES } }),
      Task.countDocuments({ status: { $ne: "done" } }),
      Task.countDocuments({ status: { $ne: "done" }, dueDate: { $lt: now } }),
      Task.find({ status: { $ne: "done" }, dueDate: { $lte: nextWeek } })
        .sort("dueDate")
        .limit(6)
        .populate({ path: "project", select: "title" }),
      ActivityLog.find().sort("-createdAt").limit(10).populate({ path: "user", select: "name" }),
    ]);
  const charts = await getChartData();

  res.json({
    counts: {
      clients: clientCount,
      projects: projectCount,
      activeProjects: activeProjectCount,
      openTasks: openTaskCount,
      overdueTasks: overdueTaskCount,
    },
    dueTasks,
    recentActivity,
    charts,
  });
};

// GET /api/activity
const getActivity = async (req, res) => {
  const data = await ActivityLog.find().sort("-createdAt").limit(200).populate("user", "name");
  res.json({ data });
};

module.exports = { getDashboard, getActivity };
