const express = require("express");
const {
  lookupPincode,
  convertCurrency,
  listCurrencies,
} = require("../controllers/external.controller");
const { protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(protect);

router.get("/pincode/:pincode", lookupPincode);
router.get("/currency", convertCurrency);
router.get("/currencies", listCurrencies);

module.exports = router;
