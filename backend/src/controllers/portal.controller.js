const Client = require("../models/client.model");
const Project = require("../models/project.model");
const Quotation = require("../models/quotation.model");
const Task = require("../models/task.model");
const { quotationPdf } = require("../utils/billingHelpers");
const { sendPdf } = require("../services/pdf.service");
const { sendDownload } = require("../utils/fileHelpers");
const { logActivity } = require("../services/activity.service");
const { QUOTATION_POPULATE } = require("./quotation.controller");

const PUBLIC_PROJECT_FIELDS =
  "title description status propertyType style rooms location areaSqft budget startDate endDate milestones gallery documents feedback designer";

const clientIdOf = (req, res) => {
  if (!req.user.client) {
    res.status(403);
    throw new Error("Your login is not linked to a client record");
  }
  return req.user.client;
};

// Finds a record that belongs to the logged-in client, or 404
const findOwned = async (Model, id, req, res, label) => {
  const doc = await Model.findOne({ _id: id, client: clientIdOf(req, res) });
  if (!doc) {
    res.status(404);
    throw new Error(`${label} not found`);
  }
  return doc;
};

// GET /api/portal/overview
const getOverview = async (req, res) => {
  const clientId = clientIdOf(req, res);
  const [client, projects, pendingQuotations] = await Promise.all([
    Client.findById(clientId).select("name email phone address"),
    Project.find({ client: clientId }).select("title status startDate endDate location style gallery").sort("-createdAt"),
    Quotation.countDocuments({ client: clientId, status: "sent" }),
  ]);

  res.json({
    client,
    projects,
    pendingQuotations,
  });
};

// GET /api/portal/projects/:id  -> project, task counts and quotations
const getProject = async (req, res) => {
  const clientId = clientIdOf(req, res);
  const project = await Project.findOne({ _id: req.params.id, client: clientId })
    .select(PUBLIC_PROJECT_FIELDS)
    .populate("designer", "name email phone");
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  const [taskStats, quotations] = await Promise.all([
    Task.aggregate([{ $match: { project: project._id } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    Quotation.find({ project: project._id, status: { $ne: "draft" } }).select("quoteNumber title total status"),
  ]);

  const tasks = { todo: 0, in_progress: 0, done: 0 };
  taskStats.forEach((stat) => {
    tasks[stat._id] = stat.count;
  });

  res.json({ data: project, tasks, quotations });
};

// GET /api/portal/projects/:id/documents/:docId/download
const downloadProjectDocument = async (req, res) => {
  const project = await findOwned(Project, req.params.id, req, res, "Project");
  const file = project.documents.id(req.params.docId);
  if (!file) {
    res.status(404);
    throw new Error("Document not found");
  }
  await sendDownload(res, "documents", file);
};

// POST /api/portal/projects/:id/feedback  { rating 1-5, comment }
const submitFeedback = async (req, res) => {
  const project = await findOwned(Project, req.params.id, req, res, "Project");
  if (project.status !== "completed") {
    res.status(400);
    throw new Error("Feedback can be given once the project is completed");
  }
  project.feedback = { rating: req.body.rating, comment: req.body.comment, submittedAt: new Date() };
  await project.save();
  logActivity(req, "left feedback on", "Project", project, project.title);
  res.json({ message: "Thank you for your feedback!", data: project.feedback });
};

// GET /api/portal/quotations
const getQuotations = async (req, res) => {
  const quotations = await Quotation.find({ client: clientIdOf(req, res), status: { $ne: "draft" } })
    .populate("project", "title")
    .sort("-issueDate");
  res.json({ data: quotations });
};

// GET /api/portal/quotations/:id
const getQuotation = async (req, res) => {
  const quotation = await findOwned(Quotation, req.params.id, req, res, "Quotation");
  if (quotation.status === "draft") {
    res.status(404);
    throw new Error("Quotation not found");
  }
  await quotation.populate(QUOTATION_POPULATE);
  res.json({ data: quotation });
};

// PUT /api/portal/quotations/:id/respond  { decision: "accepted" | "rejected", comment }
const respondToQuotation = async (req, res) => {
  const { decision, comment } = req.body;
  if (!["accepted", "rejected"].includes(decision)) {
    res.status(400);
    throw new Error('Decision must be "accepted" or "rejected"');
  }

  const quotation = await findOwned(Quotation, req.params.id, req, res, "Quotation");
  if (quotation.status !== "sent") {
    res.status(400);
    throw new Error(`This quotation is already ${quotation.status}`);
  }

  quotation.status = decision;
  quotation.clientResponse = { respondedAt: new Date(), comment };
  await quotation.save();
  logActivity(req, decision, "Quotation", quotation, quotation.quoteNumber);
  res.json({ message: `Quotation ${decision}`, data: quotation });
};

// GET /api/portal/quotations/:id/pdf
const downloadQuotationPdf = async (req, res) => {
  const quotation = await findOwned(Quotation, req.params.id, req, res, "Quotation");
  await quotation.populate(QUOTATION_POPULATE);
  sendPdf(res, await quotationPdf(quotation), `${quotation.quoteNumber}.pdf`);
};

module.exports = {
  getOverview,
  getProject,
  downloadProjectDocument,
  submitFeedback,
  getQuotations,
  getQuotation,
  respondToQuotation,
  downloadQuotationPdf,
};
