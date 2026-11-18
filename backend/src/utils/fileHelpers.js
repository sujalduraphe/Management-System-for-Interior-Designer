const fs = require("fs");
const path = require("path");

const UPLOAD_ROOT = path.join(__dirname, "..", "..", "uploads");

const getFilePath = (folder, filename) => path.join(UPLOAD_ROOT, folder, path.basename(filename));

// Converts a multer file into what we store in MongoDB
const toFileInfo = (file) => ({
  filename: file.filename,
  originalName: file.originalname,
  mimetype: file.mimetype,
  size: file.size,
});

const removeFile = async (folder, filename) => {
  if (!filename) return;
  try {
    await fs.promises.unlink(getFilePath(folder, filename));
  } catch (error) {
    if (error.code !== "ENOENT") console.error(`Could not delete file: ${error.message}`);
  }
};

const sendDownload = (res, folder, fileInfo) => {
  const filePath = getFilePath(folder, fileInfo.filename);
  if (!fs.existsSync(filePath)) {
    res.status(404);
    throw new Error("File not found on server");
  }
  res.download(filePath, fileInfo.originalName || fileInfo.filename);
};

module.exports = { UPLOAD_ROOT, getFilePath, toFileInfo, removeFile, sendDownload };
