const { pick, findAll, searchFilter, ensureRefExists } = require("./queryHelpers");
const { logActivity } = require("../services/activity.service");

// generic getAll / getById / create / update / remove for the simpler modules
const createCrudController = ({
  Model,
  entity,
  fields,
  populate = [],
  searchFields = [],
  filterFields = [],
  refs = [],
  defaults,
  labelField = "title",
  onDelete,
}) => {
  const hasCreatedBy = Boolean(Model.schema.path("createdBy"));

  const buildFilter = (query) => {
    const filter = { ...searchFilter(query.search, searchFields) };
    filterFields.forEach((field) => {
      if (query[field]) filter[field] = query[field];
    });
    return filter;
  };

  const checkRefs = async (body, res) => {
    for (const ref of refs) {
      // empty select sends ""
      if (body[ref.field] === "") body[ref.field] = undefined;
      await ensureRefExists(ref.Model, body[ref.field], res, ref.label);
    }
  };

  const findOr404 = async (id, res) => {
    const doc = await Model.findById(id);
    if (!doc) {
      res.status(404);
      throw new Error(`${entity} not found`);
    }
    return doc;
  };

  const getAll = async (req, res) => {
    const result = await findAll(Model, buildFilter(req.query), req.query, populate);
    res.json(result);
  };

  const getById = async (req, res) => {
    const doc = await findOr404(req.params.id, res);
    await doc.populate(populate);
    res.json({ data: doc });
  };

  const create = async (req, res) => {
    const body = pick(req.body, fields);
    await checkRefs(body, res);

    const doc = await Model.create({
      ...(defaults ? defaults(req) : {}),
      ...body,
      ...(hasCreatedBy && { createdBy: req.user._id }),
    });
    await doc.populate(populate);
    logActivity(req, "created", entity, doc, doc[labelField]);
    res.status(201).json({ message: `${entity} created successfully`, data: doc });
  };

  const update = async (req, res) => {
    const doc = await findOr404(req.params.id, res);
    const body = pick(req.body, fields);
    await checkRefs(body, res);

    doc.set(body);
    await doc.save();
    await doc.populate(populate);
    logActivity(req, "updated", entity, doc, doc[labelField]);
    res.json({ message: `${entity} updated successfully`, data: doc });
  };

  const remove = async (req, res) => {
    const doc = await findOr404(req.params.id, res);
    if (onDelete) await onDelete(doc, res);
    await doc.deleteOne();
    logActivity(req, "deleted", entity, doc, doc[labelField]);
    res.json({ message: `${entity} deleted successfully` });
  };

  return { getAll, getById, create, update, remove, findOr404 };
};

module.exports = createCrudController;
