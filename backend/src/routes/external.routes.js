const express = require("express");
const { lookupPincode, convertCurrency } = require("../controllers/external.controller");
const { protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(protect);

router.get("/pincode/:pincode", lookupPincode); // India Post API
router.get("/currency", convertCurrency); // Frankfurter API

module.exports = router;
