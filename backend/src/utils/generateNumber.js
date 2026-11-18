const Counter = require("../models/counter.model");

// QT-1, QT-2 ... / INV-1, INV-2 ...
const generateNumber = async (prefix) => {
  const counter = await Counter.findByIdAndUpdate(prefix, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
  return `${prefix}-${counter.seq}`;
};

module.exports = generateNumber;
