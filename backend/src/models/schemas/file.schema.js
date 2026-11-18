const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String },
    mimetype: { type: String },
    size: { type: Number },
    caption: { type: String, trim: true },
    tag: {
      type: String,
      enum: ["site_photo", "design", "render", "before", "after", "other"],
      default: "other",
    },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

module.exports = fileSchema;
