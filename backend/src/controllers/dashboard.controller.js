const Client = require("../models/client.model");
const Project = require("../models/project.model");
const Task = require("../models/task.model");
const ActivityLog = require("../models/activityLog.model");
const Quotation = require("../models/quotation.model");
const Expense = require("../models/expense.model");

const ACTIVE_STATUSES = ["design", "approved", "in_progress"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const getChartData = async () => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5, 1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [statusCounts, monthlyQuotes, activeProjects] = await Promise.all([
    Project.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Quotation.aggregate([
      { $match: { status: { $ne: "draft" }, issueDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: "$issueDate" }, month: { $month: "$issueDate" } },
          quoted: { $sum: "$total" },
          accepted: { $sum: { $cond: [{ $eq: ["$status", "accepted"] }, "$total", 0] } },
        },
      },
    ]),
    Project.find({ status: { $in: ACTIVE_STATUSES } }).sort("-createdAt").limit(6).select("title budget"),
  ]);

  const quotationsByMonth = [];
  for (let i = 0; i < 6; i++) {
    const date = new Date(sixMonthsAgo);
    date.setMonth(sixMonthsAgo.getMonth() + i);
    const found = monthlyQuotes.find((m) => m._id.year === date.getFullYear() && m._id.month === date.getMonth() + 1);
    quotationsByMonth.push({
      month: MONTHS[date.getMonth()],
      quoted: found ? Math.round(found.quoted) : 0,
      accepted: found ? Math.round(found.accepted) : 0,
    });
  }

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

  return { projectsByStatus, quotationsByMonth, budgetVsSpent };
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
        .populate([{ path: "project", select: "title" }, { path: "assignedTo", select: "name" }]),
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
  const filter = req.query.entity ? { entity: req.query.entity } : {};
  const data = await ActivityLog.find(filter).sort("-createdAt").limit(200).populate("user", "name");
  res.json({ data });
};

module.exports = { getDashboard, getActivity };
