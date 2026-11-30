const User = require("../models/user.model");
const { pick, findAll, searchFilter } = require("../utils/queryHelpers");
const { logActivity } = require("../services/activity.service");

const USER_FIELDS = ["name", "email", "phone", "designation"];

const findUserOr404 = async (id, res) => {
  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  return user;
};

// GET /api/users/team
const getTeam = async (req, res) => {
  const team = await User.find()
    .select("name email designation")
    .sort("name");
  res.json({ data: team });
};

// GET /api/users
const getUsers = async (req, res) => {
  const filter = searchFilter(req.query.search, ["name", "email", "phone"]);
  const result = await findAll(User, filter, req.query);
  res.json(result);
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  const user = await findUserOr404(req.params.id, res);
  res.json({ data: user });
};

// POST /api/users
const createUser = async (req, res) => {
  const body = pick(req.body, USER_FIELDS);
  if (!req.body.password) {
    res.status(400);
    throw new Error("Password is required");
  }
  const user = await User.create({ ...body, password: req.body.password });
  logActivity(req, "added", "User", user, user.name);
  res.status(201).json({ message: "User created successfully", data: user });
};

// PUT /api/users/:id
const updateUser = async (req, res) => {
  const user = await findUserOr404(req.params.id, res);
  const body = pick(req.body, USER_FIELDS);

  user.set(body);
  if (req.body.password) user.password = req.body.password;
  await user.save();
  res.json({ message: "User updated successfully", data: user });
};

// DELETE /api/users/:id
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
