const mongoose = require("mongoose");

// running number per prefix, e.g. { _id: "INV", seq: 4 }
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

module.exports = mongoose.model("Counter", counterSchema);
