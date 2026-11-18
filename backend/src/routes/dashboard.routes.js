const express = require("express");
const { getDashboard, getActivity } = require("../controllers/dashboard.controller");
const { protect, authorizeRoles } = require("../middleware/auth.middleware");

const router = express.Router();

// mounted at /api, so the role check is per route (router.use would also catch unknown /api paths)
const staffOnly = [protect, authorizeRoles("admin", "designer")];

router.get("/dashboard", staffOnly, getDashboard);
router.get("/activity", staffOnly, getActivity);

module.exports = router;
