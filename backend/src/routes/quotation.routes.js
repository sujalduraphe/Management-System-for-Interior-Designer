const express = require("express");
const {
  getQuotations,
  getQuotationById,
  createQuotation,
  updateQuotation,
  deleteQuotation,
  downloadQuotationPdf,
  duplicateQuotation,
} = require("../controllers/quotation.controller");
const { protect } = require("../middleware/auth.middleware");

// Quotation routes
const router = express.Router();

router.use(protect);

router.route("/").get(getQuotations).post(createQuotation);
router.route("/:id").get(getQuotationById).put(updateQuotation).delete(deleteQuotation);

router.get("/:id/pdf", downloadQuotationPdf);
router.post("/:id/duplicate", duplicateQuotation);

module.exports = router;
