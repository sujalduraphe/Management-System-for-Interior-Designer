const mongoose = require("mongoose");
const { lineItemSchema, applyTotals, totalsFields } = require("./schemas/lineItem.schema");

const quotationSchema = new mongoose.Schema(
  {
    quoteNumber: {
      type: String,
      unique: true,
    },
    title: {
      type: String,
      required: [true, "Quotation title is required"],
      trim: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Project is required"],
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Client is required"],
    },
    items: {
      type: [lineItemSchema],
      validate: [(items) => items.length > 0, "Add at least one item"],
    },
    ...totalsFields,
    status: {
      type: String,
      enum: ["draft", "sent", "accepted", "rejected"],
      default: "draft",
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
    },
    terms: {
      type: String,
      trim: true,
      default: "50% advance, 40% on material delivery, 10% on handover.",
    },
    clientResponse: {
      respondedAt: Date,
      comment: { type: String, trim: true },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

quotationSchema.pre("validate", function () {
  applyTotals(this);
});

module.exports = mongoose.model("Quotation", quotationSchema);
