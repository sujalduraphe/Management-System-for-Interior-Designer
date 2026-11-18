const mongoose = require("mongoose");

const UNITS = ["piece", "set", "sqft", "sqm", "rft", "litre", "kg", "roll", "box", "lumpsum"];

// one row of a quotation
const lineItemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, "Item description is required"],
      trim: true,
    },
    room: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
    },
    unit: {
      type: String,
      enum: UNITS,
      default: "piece",
    },
    rate: {
      type: Number,
      required: [true, "Rate is required"],
      min: [0, "Rate cannot be negative"],
    },
    amount: {
      type: Number,
      default: 0,
    },
  },
  { _id: true }
);

const round = (value) => Math.round(value * 100) / 100;

// recalculates line amounts and totals before saving
const applyTotals = (doc) => {
  doc.items.forEach((item) => {
    item.amount = round(item.quantity * item.rate);
  });
  doc.subtotal = round(doc.items.reduce((sum, item) => sum + item.amount, 0));
  doc.discountAmount = round((doc.subtotal * (doc.discountPercent || 0)) / 100);
  const taxable = doc.subtotal - doc.discountAmount;
  doc.taxAmount = round((taxable * (doc.taxRate || 0)) / 100);
  doc.total = round(taxable + doc.taxAmount);
};

// totals fields
const totalsFields = {
  subtotal: { type: Number, default: 0 },
  discountPercent: { type: Number, min: 0, max: [100, "Discount cannot exceed 100%"], default: 0 },
  discountAmount: { type: Number, default: 0 },
  taxRate: { type: Number, min: 0, default: 18 }, // GST %
  taxAmount: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
};

module.exports = { lineItemSchema, applyTotals, totalsFields, UNITS };
