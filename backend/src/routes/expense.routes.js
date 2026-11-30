const express = require("express");
const {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
} = require("../controllers/expense.controller");
const { protect } = require("../middleware/auth.middleware");

// Expense routes
const router = express.Router();

router.use(protect);

router.route("/").get(getExpenses).post(createExpense);
router.route("/:id").get(getExpenseById).put(updateExpense).delete(deleteExpense);

module.exports = router;
