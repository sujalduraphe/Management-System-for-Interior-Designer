const express = require("express");
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addGalleryImages,
  deleteGalleryImage,
  addDocument,
  downloadDocument,
  deleteDocument,
} = require("../controllers/project.controller");
const { protect, authorizeRoles } = require("../middleware/auth.middleware");
const { uploadGallery, uploadDocument, requireFile } = require("../middleware/upload.middleware");

// Project routes
const router = express.Router();

router.use(protect, authorizeRoles("admin", "designer"));

router.route("/").get(getProjects).post(createProject);
router.route("/:id").get(getProjectById).put(updateProject).delete(deleteProject);

router.post("/:id/gallery", uploadGallery.array("images", 10), requireFile, addGalleryImages);
router.delete("/:id/gallery/:imageId", deleteGalleryImage);

router.post("/:id/documents", uploadDocument.single("document"), requireFile, addDocument);
router.get("/:id/documents/:docId/download", downloadDocument);
router.delete("/:id/documents/:docId", deleteDocument);

module.exports = router;
