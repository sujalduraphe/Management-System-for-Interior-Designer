const mongoose = require("mongoose");
const fileSchema = require("./schemas/file.schema");

const PROJECT_STATUSES = ["enquiry", "design", "approved", "in_progress", "on_hold", "completed", "cancelled"];
const PROPERTY_TYPES = ["apartment", "villa", "bungalow", "office", "retail", "restaurant", "hotel", "other"];
const DESIGN_STYLES = [
  "modern",
  "contemporary",
  "minimalist",
  "traditional",
  "industrial",
  "scandinavian",
  "bohemian",
  "luxury",
  "other",
];

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: [true, "Milestone title is required"], trim: true },
  dueDate: Date,
  completed: { type: Boolean, default: false },
});

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Client is required"],
    },
    designer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    propertyType: {
      type: String,
      enum: PROPERTY_TYPES,
      default: "apartment",
    },
    style: {
      type: String,
      enum: DESIGN_STYLES,
      default: "modern",
    },
    rooms: [{ type: String, trim: true }],
    location: {
      type: String,
      trim: true,
    },
    areaSqft: {
      type: Number,
      min: [0, "Area cannot be negative"],
    },
    budget: {
      type: Number,
      min: [0, "Budget cannot be negative"],
      default: 0,
    },
    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: "enquiry",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    startDate: Date,
    endDate: {
      type: Date,
      validate: {
        validator: function (value) {
          return !value || !this.startDate || value >= this.startDate;
        },
        message: "End date cannot be before start date",
      },
    },
    milestones: [milestoneSchema],
    palette: [
      {
        hex: { type: String, trim: true },
        name: { type: String, trim: true },
        _id: false,
      },
    ],
    gallery: [fileSchema],
    documents: [fileSchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
module.exports.PROJECT_STATUSES = PROJECT_STATUSES;
