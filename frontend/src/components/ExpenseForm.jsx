import { useState } from "react";
import { api, EXPENSE_CATEGORIES, labelize, toast, toDateInput } from "../api";
import Modal from "./Modal";

export default function ExpenseForm({ expense, projectId, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: expense ? expense.title : "",
    category: expense ? expense.category : "material",
    vendor: expense ? expense.vendor || "" : "",
    amount: expense ? expense.amount : "",
    date: expense ? toDateInput(expense.date) : toDateInput(new Date()),
    paid: expense ? expense.paid : false,
    notes: expense ? expense.notes || "" : "",
  });
  const [error, setError] = useState("");

  function handleChange(e) {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = { ...form, amount: Number(form.amount), project: projectId };
    try {
      if (expense) await api("/expenses/" + expense._id, "PUT", payload);
      else await api("/expenses", "POST", payload);
      toast(expense ? "Expense updated" : "Expense added");
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal title={expense ? "Edit expense" : "New expense"} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        {error && <p className="alert-error">{error}</p>}
        <div>
          <label className="label">Item / description</label>
          <input className="input" name="title" value={form.title} onChange={handleChange} required />
        </div>
        <div className="grid-form">
          <div>
            <label className="label">Category</label>
            <select className="input" name="category" value={form.category} onChange={handleChange}>
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Vendor</label>
            <input className="input" name="vendor" value={form.vendor} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Amount (₹)</label>
            <input className="input" type="number" min="0" step="any" name="amount" value={form.amount} onChange={handleChange} required />
          </div>
          <div>
            <label className="label">Date</label>
            <input className="input" type="date" name="date" value={form.date} onChange={handleChange} required />
          </div>
        </div>
        <label className="check">
          <input type="checkbox" name="paid" checked={form.paid} onChange={handleChange} /> Paid to vendor
        </label>
        <div>
          <label className="label">Notes</label>
          <textarea className="input" name="notes" rows="2" value={form.notes} onChange={handleChange}></textarea>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save</button>
        </div>
      </form>
    </Modal>
  );
}
