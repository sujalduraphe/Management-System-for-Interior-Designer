const express = require("express");
const { getSiteWeather, getColorPalette } = require("../controllers/external.controller");
const { protect } = require("../middleware/auth.middleware");

// External routes
const router = express.Router();

router.use(protect);

router.get("/weather", getSiteWeather);
router.get("/palette", getColorPalette);

module.exports = router;
