const express = require("express");
const { getDashboard, getActivity } = require("../controllers/dashboard.controller");
const { protect, authorizeRoles } = require("../middleware/auth.middleware");

// Dashboard routes
const router = express.Router();

const staffOnly = [protect, authorizeRoles("admin", "designer")];

router.get("/dashboard", staffOnly, getDashboard);
router.get("/activity", staffOnly, getActivity);

module.exports = router;
