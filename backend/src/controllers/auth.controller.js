const User = require("../models/user.model");
const generateToken = require("../utils/generateToken");
const { pick } = require("../utils/queryHelpers");

const toUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  designation: user.designation,
  client: user.client,
});

// POST /api/auth/register
const registerUser = async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(409);
    throw new Error("User with this email already exists");
  }

  // role is not taken from the body so nobody can self-register as admin
  const user = await User.create({ name, email, password, phone });

  res.status(201).json({
    message: "User registered successfully",
    token: generateToken(user),
    user: toUserResponse(user),
  });
};

// POST /api/auth/login
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  res.json({
    message: "Login successful",
    token: generateToken(user),
    user: toUserResponse(user),
  });
};

// GET /api/auth/me (protected)
const getCurrentUser = async (req, res) => {
  res.json({ user: toUserResponse(req.user) });
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  req.user.set(pick(req.body, ["name", "phone", "designation"]));
  await req.user.save();
  res.json({ message: "Profile updated successfully", user: toUserResponse(req.user) });
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    res.status(400);
    throw new Error("Current and new password are required");
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) {
    res.status(401);
    throw new Error("Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();
  res.json({ message: "Password changed successfully" });
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
  changePassword,
  toUserResponse,
};
