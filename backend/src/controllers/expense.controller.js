const Expense = require("../models/expense.model");
const Project = require("../models/project.model");
const createCrudController = require("../utils/crudFactory");

const expenses = createCrudController({
  Model: Expense,
  entity: "Expense",
  fields: ["project", "title", "category", "vendor", "amount", "date", "paid", "notes"],
  populate: [{ path: "project", select: "title budget" }],
  searchFields: ["title", "vendor"],
  filterFields: ["project", "category", "paid"],
  refs: [{ field: "project", Model: Project, label: "project" }],
});

// GET /api/expenses
// GET /api/expenses/:id
// POST /api/expenses
// PUT /api/expenses/:id
// DELETE /api/expenses/:id
module.exports = {
  getExpenses: expenses.getAll,
  getExpenseById: expenses.getById,
  createExpense: expenses.create,
  updateExpense: expenses.update,
  deleteExpense: expenses.remove,
};
