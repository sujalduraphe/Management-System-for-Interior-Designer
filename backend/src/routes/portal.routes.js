const express = require("express");
const portal = require("../controllers/portal.controller");
const { protect, authorizeRoles } = require("../middleware/auth.middleware");

// Portal routes
const router = express.Router();

router.use(protect, authorizeRoles("client"));

router.get("/overview", portal.getOverview);
router.get("/projects/:id", portal.getProject);
router.get("/projects/:id/documents/:docId/download", portal.downloadProjectDocument);
router.post("/projects/:id/feedback", portal.submitFeedback);

router.get("/quotations", portal.getQuotations);
router.get("/quotations/:id", portal.getQuotation);
router.put("/quotations/:id/respond", portal.respondToQuotation);
router.get("/quotations/:id/pdf", portal.downloadQuotationPdf);

module.exports = router;
