import { useEffect, useState } from "react";
import { api, EXPENSE_CATEGORIES, formatDate, formatMoney, labelize, query, toast } from "../api";
import { exportCSV } from "../fileUtils";
import BudgetBar from "../components/BudgetBar";
import ExpenseForm from "../components/ExpenseForm";

export default function ProjectExpenses({ project, onChange }) {
  const [expenses, setExpenses] = useState(null);
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);

  function loadExpenses() {
    api("/expenses" + query({ project: project._id, category, sort: "-date" }))
      .then((res) => setExpenses(res.data))
      .catch((err) => setError(err.message));
  }

  useEffect(loadExpenses, [project._id, category]);

  function refresh() {
    loadExpenses();
    onChange();
  }

  async function togglePaid(expense) {
    try {
      await api("/expenses/" + expense._id, "PUT", { paid: !expense.paid });
      refresh();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function handleDelete(expense) {
    if (!window.confirm("Delete the expense \"" + expense.title + "\"?")) return;
    try {
      await api("/expenses/" + expense._id, "DELETE");
      toast("Expense deleted");
      refresh();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  // Export
  function handleExport() {
    const rows = expenses.map((e) => ({
      date: e.date ? e.date.slice(0, 10) : "",
      item: e.title,
      category: e.category,
      vendor: e.vendor,
      amount: e.amount,
      paid: e.paid ? "yes" : "no",
    }));
    const columns = ["date", "item", "category", "vendor", "amount", "paid"].map((k) => ({ key: k, label: k }));
    exportCSV(rows, columns, project.title + " - expenses.csv");
  }

  const list = expenses || [];
  const total = list.reduce((sum, e) => sum + e.amount, 0);
  const unpaid = list.filter((e) => !e.paid).reduce((sum, e) => sum + e.amount, 0);

  const byCategory = EXPENSE_CATEGORIES.map((c) => ({
    category: c,
    amount: list.filter((e) => e.category === c).reduce((sum, e) => sum + e.amount, 0),
  })).filter((c) => c.amount > 0);

  return (
    <section className="stack-lg">
      {!category && (
        <div className="card">
          <h2>Budget usage</h2>
          <BudgetBar budget={project.budget} spent={total} />
          <div className="grid-3 mt-3">
            <div>
              <p className="small muted">Total spent</p>
              <p className="bold">{formatMoney(total)}</p>
            </div>
            <div>
              <p className="small muted">Unpaid to vendors</p>
              <p className={unpaid > 0 ? "bold text-red" : "bold"}>{formatMoney(unpaid)}</p>
            </div>
            <div>
              <p className="small muted">Remaining budget</p>
              <p className={project.budget - total < 0 ? "bold text-red" : "bold"}>{formatMoney(project.budget - total)}</p>
            </div>
          </div>
          {byCategory.length > 0 && (
            <div className="category-chips mt-3">
              {byCategory.map((c) => (
                <span className="chip" key={c.category}>{labelize(c.category)}: {formatMoney(c.amount)}</span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="row-between">
        <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
        </select>
        <div className="row">
          <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={list.length === 0}>Export CSV</button>
          <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>Add expense</button>
        </div>
      </div>

      {error && <p className="alert-error">{error}</p>}
      {!expenses && !error && <p className="loading">Loading...</p>}
      {expenses && list.length === 0 && <div className="empty"><p>No expenses recorded.</p></div>}

      {list.length > 0 && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr><th>Date</th><th>Item</th><th>Category</th><th>Vendor</th><th className="text-right">Amount</th><th>Paid</th><th></th></tr>
            </thead>
            <tbody>
              {list.map((e) => (
                <tr key={e._id}>
                  <td className="nowrap">{formatDate(e.date)}</td>
                  <td>{e.title}</td>
                  <td>{labelize(e.category)}</td>
                  <td>{e.vendor || "-"}</td>
                  <td className="text-right">{formatMoney(e.amount)}</td>
                  <td><input type="checkbox" checked={e.paid} onChange={() => togglePaid(e)} /></td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(e)}>Edit</button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(e)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bold"><td colSpan="4">Total</td><td>{formatMoney(total)}</td><td colSpan="2"></td></tr>
            </tfoot>
          </table>
        </div>
      )}

      {editing && (
        <ExpenseForm expense={editing._id ? editing : null} projectId={project._id} onClose={() => setEditing(null)} onSaved={refresh} />
      )}
    </section>
  );
}
