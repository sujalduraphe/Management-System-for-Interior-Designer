const User = require("../models/user.model");
const Client = require("../models/client.model");
const { pick, findAll, searchFilter, ensureRefExists } = require("../utils/queryHelpers");
const { logActivity } = require("../services/activity.service");

const USER_FIELDS = ["name", "email", "phone", "role", "designation", "client"];

const findUserOr404 = async (id, res) => {
  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  return user;
};

// A client login must point to a Client record; staff logins must not
const checkClientLink = async (body, res) => {
  if (body.client === "") body.client = undefined;
  if (body.role === "client" && !body.client) {
    res.status(400);
    throw new Error("Select which client this portal login belongs to");
  }
  if (body.role && body.role !== "client") body.client = undefined;
  await ensureRefExists(Client, body.client, res, "client");
};

// GET /api/users/team  (admin + designer) -> lightweight list for "assign to" dropdowns
const getTeam = async (req, res) => {
  const team = await User.find({ role: { $in: ["admin", "designer"] } })
    .select("name email role designation")
    .sort("name");
  res.json({ data: team });
};

// GET /api/users?search=&page=  (admin)
const getUsers = async (req, res) => {
  const filter = searchFilter(req.query.search, ["name", "email", "phone"]);
  const result = await findAll(User, filter, req.query, [{ path: "client", select: "name" }]);
  res.json(result);
};

// GET /api/users/:id  (admin)
const getUserById = async (req, res) => {
  const user = await findUserOr404(req.params.id, res);
  await user.populate("client", "name");
  res.json({ data: user });
};

// POST /api/users  (admin) -> add a team member or a client portal login
const createUser = async (req, res) => {
  const body = pick(req.body, USER_FIELDS);
  if (!req.body.password) {
    res.status(400);
    throw new Error("Password is required");
  }
  await checkClientLink(body, res);

  const user = await User.create({ ...body, password: req.body.password });
  logActivity(req, "added", "User", user, user.name);
  res.status(201).json({ message: "User created successfully", data: user });
};

// PUT /api/users/:id  (admin)
const updateUser = async (req, res) => {
  const user = await findUserOr404(req.params.id, res);
  const body = pick(req.body, USER_FIELDS);
  const isSelf = String(user._id) === String(req.user._id);

  if (isSelf && body.role && body.role !== "admin") {
    res.status(400);
    throw new Error("You cannot remove your own admin access");
  }
  await checkClientLink({ role: user.role, ...body }, res);

  user.set(body);
  if (body.role && body.role !== "client") user.client = undefined;
  if (req.body.password) user.password = req.body.password;
  await user.save();
  res.json({ message: "User updated successfully", data: user });
};

// DELETE /api/users/:id  (admin)
const deleteUser = async (req, res) => {
  const user = await findUserOr404(req.params.id, res);
  if (String(user._id) === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot delete your own account");
  }
  await user.deleteOne();
  logActivity(req, "removed", "User", user, user.name);
  res.json({ message: "User deleted successfully" });
};

module.exports = { getTeam, getUsers, getUserById, createUser, updateUser, deleteUser };
