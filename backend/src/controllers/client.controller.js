const Client = require("../models/client.model");
const Project = require("../models/project.model");
const User = require("../models/user.model");
const { pick, findAll, searchFilter } = require("../utils/queryHelpers");
const { logActivity } = require("../services/activity.service");

const CLIENT_FIELDS = ["name", "email", "phone", "address", "notes"];

// GET /api/clients?search=&page=&limit=
const getClients = async (req, res) => {
  const filter = searchFilter(req.query.search, ["name", "email", "phone", "address.city"]);
  const result = await findAll(Client, filter, req.query);
  res.json(result);
};

// GET /api/clients/:id
const getClientById = async (req, res) => {
  const client = await Client.findById(req.params.id);
  if (!client) {
    res.status(404);
    throw new Error("Client not found");
  }

  const [projects, portalUsers] = await Promise.all([
    Project.find({ client: client._id }).select("title status budget startDate endDate"),
    User.find({ client: client._id }).select("name email"),
  ]);
  res.json({ data: client, projects, portalUsers });
};

// POST /api/clients
const createClient = async (req, res) => {
  const client = await Client.create({
    ...pick(req.body, CLIENT_FIELDS),
    createdBy: req.user._id,
  });
  logActivity(req, "added", "Client", client, client.name);
  res.status(201).json({ message: "Client created successfully", data: client });
};

// PUT /api/clients/:id
const updateClient = async (req, res) => {
  const client = await Client.findByIdAndUpdate(req.params.id, pick(req.body, CLIENT_FIELDS), {
    returnDocument: "after",
    runValidators: true,
  });
  if (!client) {
    res.status(404);
    throw new Error("Client not found");
  }
  res.json({ message: "Client updated successfully", data: client });
};

// DELETE /api/clients/:id
const deleteClient = async (req, res) => {
  const client = await Client.findById(req.params.id);
  if (!client) {
    res.status(404);
    throw new Error("Client not found");
  }

  const projectCount = await Project.countDocuments({ client: client._id });
  if (projectCount > 0) {
    res.status(409);
    throw new Error(`Cannot delete client with ${projectCount} project(s). Delete the projects first.`);
  }

  // the client's portal login is useless without the client
  await User.deleteMany({ client: client._id });
  await client.deleteOne();
  logActivity(req, "deleted", "Client", client, client.name);
  res.json({ message: "Client deleted successfully" });
};

module.exports = { getClients, getClientById, createClient, updateClient, deleteClient };
