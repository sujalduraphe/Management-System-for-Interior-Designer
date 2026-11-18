const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const { UPLOAD_ROOT } = require("../utils/fileHelpers");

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
const createUploader = (folder, allowed = "images") => {
  const destination = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(destination, { recursive: true });

  const allowedTypes = allowed === "images" ? IMAGE_TYPES : DOCUMENT_TYPES;

  return multer({
    storage: multer.diskStorage({
      destination,
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`);
      },
    }),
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

const uploadGallery = createUploader("gallery", "images");
const uploadDocument = createUploader("documents", "documents");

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
