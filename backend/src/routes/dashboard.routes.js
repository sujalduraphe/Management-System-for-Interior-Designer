const express = require("express");
const { getDashboard, getActivity } = require("../controllers/dashboard.controller");
const { protect } = require("../middleware/auth.middleware");

// Dashboard routes
const router = express.Router();

router.get("/dashboard", protect, getDashboard);
router.get("/activity", protect, getActivity);

module.exports = router;
