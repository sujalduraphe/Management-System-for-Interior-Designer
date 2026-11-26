const express = require("express");
const { lookupPincode, convertCurrency } = require("../controllers/external.controller");
const { protect } = require("../middleware/auth.middleware");

// External routes
const router = express.Router();

router.use(protect);

router.get("/pincode/:pincode", lookupPincode);
router.get("/currency", convertCurrency);

module.exports = router;
