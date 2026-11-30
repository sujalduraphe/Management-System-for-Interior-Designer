const mongoose = require("mongoose");
const Project = require("../models/project.model");
const Client = require("../models/client.model");
const Task = require("../models/task.model");
const Quotation = require("../models/quotation.model");
const Expense = require("../models/expense.model");
const { pick, findAll, searchFilter, ensureRefExists } = require("../utils/queryHelpers");
const { saveFile, removeFile, sendDownload } = require("../utils/fileHelpers");
const { logActivity } = require("../services/activity.service");

const PROJECT_FIELDS = [
  "title",
  "description",
  "client",
  "designer",
  "propertyType",
  "style",
  "rooms",
  "location",
  "areaSqft",
  "budget",
  "status",
  "priority",
  "startDate",
  "endDate",
  "milestones",
];

const PROJECT_POPULATE = [
  { path: "client", select: "name phone email" },
  { path: "designer", select: "name email" },
];

const findProjectOr404 = async (id, res) => {
  const project = await Project.findById(id);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }
  return project;
};

const buildProjectSummary = async (project) => {
  const projectId = new mongoose.Types.ObjectId(project._id);
  const taskStats = await Task.aggregate([{ $match: { project: projectId } }, { $group: { _id: "$status", count: { $sum: 1 } } }]);

  const tasks = { not_started: 0, in_progress: 0, done: 0 };
  taskStats.forEach((stat) => {
    tasks[stat._id] = stat.count;
  });

  const [expenseStats] = await Expense.aggregate([
    { $match: { project: projectId } },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
        paid: { $sum: { $cond: ["$paid", "$amount", 0] } },
        count: { $sum: 1 },
      },
    },
  ]);
  const expenses = { total: expenseStats?.total || 0, paid: expenseStats?.paid || 0, count: expenseStats?.count || 0 };

  return { tasks, expenses };
};

// GET /api/projects
const getProjects = async (req, res) => {
  const filter = searchFilter(req.query.search, ["title", "location", "description"]);
  if (req.query.status) filter.status = req.query.status;
  const result = await findAll(Project, filter, req.query, PROJECT_POPULATE);
  res.json(result);
};

// GET /api/projects/:id
const getProjectById = async (req, res) => {
  const project = await findProjectOr404(req.params.id, res);
  await project.populate(PROJECT_POPULATE);
  res.json({ data: project, summary: await buildProjectSummary(project) });
};

// POST /api/projects
const createProject = async (req, res) => {
  const body = pick(req.body, PROJECT_FIELDS);
  if (!body.client) {
    res.status(400);
    throw new Error("Client is required");
  }
  await ensureRefExists(Client, body.client, res, "client");

  const project = await Project.create({
    designer: req.user._id,
    ...body,
    createdBy: req.user._id,
  });
  await project.populate(PROJECT_POPULATE);
  logActivity(req, "created", "Project", project, project.title);
  res.status(201).json({ message: "Project created successfully", data: project });
};

// PUT /api/projects/:id
const updateProject = async (req, res) => {
  const project = await findProjectOr404(req.params.id, res);

  const body = pick(req.body, PROJECT_FIELDS);
  await ensureRefExists(Client, body.client, res, "client");

  project.set(body);
  await project.save();
  await project.populate(PROJECT_POPULATE);
  logActivity(req, "updated", "Project", project, project.title);
  res.json({ message: "Project updated successfully", data: project });
};

// DELETE /api/projects/:id
const deleteProject = async (req, res) => {
  const project = await findProjectOr404(req.params.id, res);

  await Promise.all([
    Task.deleteMany({ project: project._id }),
    Quotation.deleteMany({ project: project._id }),
    Expense.deleteMany({ project: project._id }),
  ]);

  await Promise.all([
    ...project.gallery.map((image) => removeFile("gallery", image)),
    ...project.documents.map((file) => removeFile("documents", file)),
  ]);

  await project.deleteOne();
  logActivity(req, "deleted", "Project", project, project.title);
  res.json({ message: "Project and its related records deleted successfully" });
};

// POST /api/projects/:id/gallery
const addGalleryImages = async (req, res) => {
  const project = await findProjectOr404(req.params.id, res);
  for (const file of req.files) {
    const stored = await saveFile("gallery", file);
    project.gallery.push({ ...stored, tag: req.body.tag, caption: req.body.caption });
  }
  await project.save();
  res.status(201).json({ message: `${req.files.length} image(s) uploaded`, data: project.gallery });
};

// DELETE /api/projects/:id/gallery/:imageId
const deleteGalleryImage = async (req, res) => {
  const project = await findProjectOr404(req.params.id, res);
  const image = project.gallery.id(req.params.imageId);
  if (!image) {
    res.status(404);
    throw new Error("Image not found");
  }
  await removeFile("gallery", image);
  image.deleteOne();
  await project.save();
  res.json({ message: "Image deleted", data: project.gallery });
};

// POST /api/projects/:id/documents
const addDocument = async (req, res) => {
  const project = await findProjectOr404(req.params.id, res);
  const stored = await saveFile("documents", req.file);
  project.documents.push({ ...stored, caption: req.body.caption });
  await project.save();
  res.status(201).json({ message: "Document uploaded", data: project.documents });
};

// GET /api/projects/:id/documents/:docId/download
const downloadDocument = async (req, res) => {
  const project = await findProjectOr404(req.params.id, res);
  const file = project.documents.id(req.params.docId);
  if (!file) {
    res.status(404);
    throw new Error("Document not found");
  }
  await sendDownload(res, "documents", file);
};

// DELETE /api/projects/:id/documents/:docId
const deleteDocument = async (req, res) => {
  const project = await findProjectOr404(req.params.id, res);
  const file = project.documents.id(req.params.docId);
  if (!file) {
    res.status(404);
    throw new Error("Document not found");
  }
  await removeFile("documents", file);
  file.deleteOne();
  await project.save();
  res.json({ message: "Document deleted", data: project.documents });
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addGalleryImages,
  deleteGalleryImage,
  addDocument,
  downloadDocument,
  deleteDocument,
  buildProjectSummary,
};
