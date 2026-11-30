const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cloudinary = require("cloudinary").v2;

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

const uploadToCloudinary = (file, folder) =>
  new Promise((resolve, reject) => {
    const isImage = file.mimetype.startsWith("image/");
    const options = {
      folder: `interior-desk/${folder}`,
      resource_type: isImage ? "image" : "raw",
      public_id: isImage ? undefined : randomName(file.originalname),
    };
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        console.error("Cloudinary upload error:", error);
        return reject(new Error(`Cloud upload failed: ${error.message}`));
      }
      resolve(result);
    });
    stream.end(file.buffer);
  });

// Save to Cloudinary, or to backend/uploads if Cloudinary is not set
const saveFile = async (folder, file) => {
  const info = { originalName: file.originalname, mimetype: file.mimetype, size: file.size };
  console.log(`Upload: ${file.originalname} (${file.mimetype}, ${file.size} bytes) -> ${isCloudinaryReady() ? "cloudinary" : "local"}`);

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
