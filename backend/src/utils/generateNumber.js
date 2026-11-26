const Counter = require("../models/counter.model");

const generateNumber = async (prefix) => {
  const counter = await Counter.findByIdAndUpdate(prefix, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
  return `${prefix}-${counter.seq}`;
};

module.exports = generateNumber;
