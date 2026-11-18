// only copy allowed fields from req.body
const pick = (source, allowedFields) => {
  const result = {};
  allowedFields.forEach((field) => {
    if (source[field] !== undefined) result[field] = source[field];
  });
  return result;
};

// find with optional ?sort= (default newest first), returns { data }
const findAll = async (Model, filter, query, populate = []) => {
  const data = await Model.find(filter).sort(query.sort || "-createdAt").populate(populate);
  return { data };
};

// Builds a case-insensitive regex search across several fields
const searchFilter = (search, fields) => {
  if (!search) return {};
  const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return { $or: fields.map((field) => ({ [field]: { $regex: escaped, $options: "i" } })) };
};

// 400 if a referenced id doesn't exist
const ensureRefExists = async (Model, id, res, label) => {
  if (id === undefined) return;
  const exists = await Model.exists({ _id: id });
  if (!exists) {
    res.status(400);
    throw new Error(`Selected ${label} does not exist`);
  }
};

module.exports = { pick, findAll, searchFilter, ensureRefExists };
