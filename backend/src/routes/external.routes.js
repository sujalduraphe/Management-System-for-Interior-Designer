const express = require("express");
const { lookupPincode } = require("../controllers/external.controller");
const { protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(protect);

router.get("/pincode/:pincode", lookupPincode);

module.exports = router;
