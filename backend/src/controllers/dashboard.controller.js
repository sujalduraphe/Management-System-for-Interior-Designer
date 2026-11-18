const Client = require("../models/client.model");
const Project = require("../models/project.model");
const Task = require("../models/task.model");
const ActivityLog = require("../models/activityLog.model");

const ACTIVE_STATUSES = ["design", "approved", "in_progress"];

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
        .populate([{ path: "project", select: "title" }, { path: "assignedTo", select: "name" }]),
      ActivityLog.find().sort("-createdAt").limit(10).populate({ path: "user", select: "name" }),
    ]);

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
  });
};

// GET /api/activity  -> latest 50 log entries
const getActivity = async (req, res) => {
  const data = await ActivityLog.find().sort("-createdAt").limit(50).populate("user", "name");
  res.json({ data });
};

module.exports = { getDashboard, getActivity };
