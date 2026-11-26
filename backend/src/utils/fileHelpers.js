const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cloudinary = require("cloudinary").v2;

/* =========================================================
   File storage for gallery photos and project documents.
   - If CLOUDINARY_* is set in .env  -> files go to Cloudinary (cloud)
   - otherwise                        -> files go to backend/uploads (local disk)
   Multer keeps the uploaded file in memory (file.buffer), and saveFile() decides where it goes.
   ========================================================= */

const UPLOAD_ROOT = path.join(__dirname, "..", "..", "uploads");

const isCloudinaryReady = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

if (isCloudinaryReady()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const getFilePath = (folder, filename) => path.join(UPLOAD_ROOT, folder, path.basename(filename));

const randomName = (originalName) =>
  `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${path.extname(originalName).toLowerCase()}`;

// Uploads a buffer to Cloudinary. Images use resource_type "image"; PDFs / Word / Excel use "raw"
// (raw files keep their extension and can be downloaded on a free account).
const uploadToCloudinary = (file, folder) =>
  new Promise((resolve, reject) => {
    const isImage = file.mimetype.startsWith("image/");
    const options = {
      folder: `interior-desk/${folder}`,
      resource_type: isImage ? "image" : "raw",
      // raw files need the extension in the public_id, images get it from Cloudinary
      public_id: isImage ? undefined : randomName(file.originalname),
    };
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(new Error(`Cloud upload failed: ${error.message}`));
      resolve(result);
    });
    stream.end(file.buffer);
  });

// Saves one multer file and returns what we store in MongoDB
const saveFile = async (folder, file) => {
  const info = { originalName: file.originalname, mimetype: file.mimetype, size: file.size };

  if (isCloudinaryReady()) {
    const result = await uploadToCloudinary(file, folder);
    return {
      ...info,
      filename: result.public_id,
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      storage: "cloudinary",
    };
  }

  const filename = randomName(file.originalname);
  await fs.promises.mkdir(path.join(UPLOAD_ROOT, folder), { recursive: true });
  await fs.promises.writeFile(getFilePath(folder, filename), file.buffer);
  return { ...info, filename, storage: "local" };
};

// Deletes a stored file. Errors are only logged: a missing file must not block deleting the record.
const removeFile = async (folder, fileInfo) => {
  if (!fileInfo) return;
  try {
    if (fileInfo.publicId) {
      await cloudinary.uploader.destroy(fileInfo.publicId, { resource_type: fileInfo.resourceType || "image" });
    } else if (fileInfo.filename) {
      await fs.promises.unlink(getFilePath(folder, fileInfo.filename));
    }
  } catch (error) {
    if (error.code !== "ENOENT") console.error(`Could not delete file: ${error.message}`);
  }
};

// Sends a stored file to the browser as a download (works for both cloud and local files)
const sendDownload = async (res, folder, fileInfo) => {
  const downloadName = fileInfo.originalName || fileInfo.filename;

  if (fileInfo.url) {
    let response;
    try {
      response = await fetch(fileInfo.url, { signal: AbortSignal.timeout(15000) });
    } catch (error) {
      res.status(502);
      throw new Error(`Could not reach cloud storage: ${error.message}`);
    }
    if (!response.ok) {
      res.status(502);
      throw new Error(`Cloud storage responded with ${response.status}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    res.attachment(downloadName);
    res.type(fileInfo.mimetype || "application/octet-stream");
    return res.send(buffer);
  }

  const filePath = getFilePath(folder, fileInfo.filename);
  if (!fs.existsSync(filePath)) {
    res.status(404);
    throw new Error("File not found on server");
  }
  res.download(filePath, downloadName);
};

module.exports = { UPLOAD_ROOT, isCloudinaryReady, getFilePath, saveFile, removeFile, sendDownload };
