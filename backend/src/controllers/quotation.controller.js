const Quotation = require("../models/quotation.model");
const Project = require("../models/project.model");
const Client = require("../models/client.model");
const generateNumber = require("../utils/generateNumber");
const { pick, findAll, searchFilter, ensureRefExists } = require("../utils/queryHelpers");
const { cleanItems, quotationPdf } = require("../utils/billingHelpers");
const { sendPdf } = require("../services/pdf.service");
const { logActivity } = require("../services/activity.service");

const QUOTATION_FIELDS = [
  "title",
  "project",
  "client",
  "items",
  "discountPercent",
  "taxRate",
  "status",
  "issueDate",
  "notes",
  "terms",
];

const QUOTATION_POPULATE = [
  { path: "project", select: "title location" },
  { path: "client", select: "name email phone address" },
];

const findQuotationOr404 = async (id, res) => {
  const quotation = await Quotation.findById(id);
  if (!quotation) {
    res.status(404);
    throw new Error("Quotation not found");
  }
  return quotation;
};

const readBody = (req) => {
  const body = pick(req.body, QUOTATION_FIELDS);
  if (body.items) body.items = cleanItems(body.items);
  return body;
};

// GET /api/quotations?project=&search=&page=&limit=
const getQuotations = async (req, res) => {
  const filter = {
    ...searchFilter(req.query.search, ["title", "quoteNumber"]),
    ...(req.query.project && { project: req.query.project }),
  };
  const result = await findAll(Quotation, filter, req.query, QUOTATION_POPULATE);
  res.json(result);
};

// GET /api/quotations/:id
const getQuotationById = async (req, res) => {
  const quotation = await findQuotationOr404(req.params.id, res);
  await quotation.populate(QUOTATION_POPULATE);
  res.json({ data: quotation });
};

// POST /api/quotations  (client defaults to the project's client)
const createQuotation = async (req, res) => {
  const body = readBody(req);
  if (!body.project) {
    res.status(400);
    throw new Error("Project is required");
  }
  const project = await Project.findById(body.project);
  if (!project) {
    res.status(400);
    throw new Error("Selected project does not exist");
  }
  body.client = body.client || project.client;
  await ensureRefExists(Client, body.client, res, "client");

  const quotation = new Quotation({ ...body, createdBy: req.user._id });
  await quotation.validate();
  quotation.quoteNumber = await generateNumber("QT");
  await quotation.save();
  await quotation.populate(QUOTATION_POPULATE);
  logActivity(req, "created", "Quotation", quotation, quotation.quoteNumber);
  res.status(201).json({ message: "Quotation created successfully", data: quotation });
};

// PUT /api/quotations/:id
const updateQuotation = async (req, res) => {
  const quotation = await findQuotationOr404(req.params.id, res);
  const body = readBody(req);
  await ensureRefExists(Project, body.project, res, "project");
  await ensureRefExists(Client, body.client, res, "client");

  quotation.set(body);
  await quotation.save();
  await quotation.populate(QUOTATION_POPULATE);
  res.json({ message: "Quotation updated successfully", data: quotation });
};

// DELETE /api/quotations/:id
const deleteQuotation = async (req, res) => {
  const quotation = await findQuotationOr404(req.params.id, res);
  await quotation.deleteOne();
  logActivity(req, "deleted", "Quotation", quotation, quotation.quoteNumber);
  res.json({ message: "Quotation deleted successfully" });
};

// GET /api/quotations/:id/pdf
const downloadQuotationPdf = async (req, res) => {
  const quotation = await findQuotationOr404(req.params.id, res);
  await quotation.populate(QUOTATION_POPULATE);
  sendPdf(res, await quotationPdf(quotation), `${quotation.quoteNumber}.pdf`);
};

// POST /api/quotations/:id/duplicate
const duplicateQuotation = async (req, res) => {
  const original = await findQuotationOr404(req.params.id, res);
  const copy = new Quotation({
    ...pick(original.toObject(), ["project", "client", "discountPercent", "taxRate", "notes", "terms"]),
    title: `${original.title} (Revised)`,
    items: original.items.map(({ description, room, quantity, unit, rate }) => ({
      description,
      room,
      quantity,
      unit,
      rate,
    })),
    createdBy: req.user._id,
  });
  copy.quoteNumber = await generateNumber("QT");
  await copy.save();
  res.status(201).json({ message: `Created ${copy.quoteNumber}`, data: copy });
};

module.exports = {
  getQuotations,
  getQuotationById,
  createQuotation,
  updateQuotation,
  deleteQuotation,
  downloadQuotationPdf,
  duplicateQuotation,
  QUOTATION_POPULATE,
};
