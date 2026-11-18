const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

// Checks the "Authorization: Bearer <token>" header and attaches the user to req.user
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401);
    throw new Error("Not authorized, no token provided");
  }

  const token = authHeader.split(" ")[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    res.status(401);
    throw new Error(
      error.name === "TokenExpiredError"
        ? "Not authorized, token expired"
        : "Not authorized, invalid token"
    );
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    res.status(401);
    throw new Error("Not authorized, user no longer exists");
  }

  req.user = user;
  next();
};

// Use after protect: authorizeRoles("admin", "designer")
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(`Role '${req.user.role}' is not allowed to access this resource`);
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };
