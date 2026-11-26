const multer = require("multer");

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const DOCUMENT_TYPES = [
  ...IMAGE_TYPES,
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

// allowed = "images" or "documents"
// memoryStorage: the file stays in memory (file.buffer) and fileHelpers.saveFile() puts it
// in Cloudinary or in backend/uploads
const createUploader = (allowed = "images") => {
  const allowedTypes = allowed === "images" ? IMAGE_TYPES : DOCUMENT_TYPES;

  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (req, file, cb) => {
      if (allowedTypes.includes(file.mimetype)) return cb(null, true);
      const error = new Error(
        allowed === "images" ? "Only JPG, PNG, WEBP or GIF images are allowed" : "File type not allowed"
      );
      error.statusCode = 400;
      cb(error);
    },
  });
};

const uploadGallery = createUploader("images");
const uploadDocument = createUploader("documents");

const requireFile = (req, res, next) => {
  if (!req.file && !(req.files && req.files.length)) {
    res.status(400);
    throw new Error("Please attach a file");
  }
  next();
};

module.exports = {
  uploadGallery,
  uploadDocument,
  requireFile,
};
