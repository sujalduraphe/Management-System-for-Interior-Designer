import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, formatMoney, labelize, query, QUOTATION_STATUSES, toast, toDateInput, UNITS } from "../api";

const EMPTY_ITEM = { description: "", room: "", quantity: 1, unit: "piece", rate: 0 };

export default function QuotationForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    project: searchParams.get("project") || "",
    title: "",
    status: "draft",
    issueDate: toDateInput(new Date()),
    discountPercent: 0,
    taxRate: "18",
    notes: "",
  });
  const [items, setItems] = useState([{ ...EMPTY_ITEM }]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const projectRes = await api("/projects" + query({ sort: "-createdAt" }));
        setProjects(projectRes.data);
        if (id) {
          const q = (await api("/quotations/" + id)).data;
          setForm({
            project: q.project?._id || q.project,
            title: q.title,
            status: q.status,
            issueDate: toDateInput(q.issueDate),
            discountPercent: q.discountPercent,
            taxRate: String(q.taxRate),
            notes: q.notes || "",
          });
          setItems(q.items.map((item) => ({ description: item.description, room: item.room || "", quantity: item.quantity, unit: item.unit, rate: item.rate })));
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function changeItem(index, field, value) {
    const copy = [...items];
    copy[index] = { ...copy[index], [field]: value };
    setItems(copy);
  }

  function removeItem(index) {
    setItems(items.filter((item, i) => i !== index));
  }

  const subtotal = items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0);
  const discount = (subtotal * (Number(form.discountPercent) || 0)) / 100;
  const tax = ((subtotal - discount) * (Number(form.taxRate) || 0)) / 100;
  const total = subtotal - discount + tax;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = { ...form, issueDate: form.issueDate || undefined, discountPercent: form.discountPercent || 0, items };
    try {
      const res = id ? await api("/quotations/" + id, "PUT", payload) : await api("/quotations", "POST", payload);
      toast("Quotation saved");
      navigate("/quotations/" + res.data._id);
    } catch (err) {
      setError(err.message);
    }
  }

  const heading = id ? "Edit quotation" : "New quotation";

  return (
    <>
      <nav className="breadcrumbs">
        <Link to="/quotations">Quotations</Link><span className="sep">/</span><span className="current">{heading}</span>
      </nav>
      <h1 className="mb-4">{heading}</h1>

      {loading && !error && <p className="loading">Loading...</p>}
      {loading && error && <p className="alert-error">{error}</p>}

      {!loading && (
        <form className="card stack-lg" onSubmit={handleSubmit}>
          {error && <p className="alert-error">{error}</p>}

          <div className="grid-3">
            <div className="span-2">
              <label className="label">Project *</label>
              <select className="input" name="project" value={form.project} onChange={handleChange} required>
                <option value="">Select project</option>
                {projects.map((p) => <option key={p._id} value={p._id}>{p.title} - {p.client?.name || ""}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Title *</label>
              <input className="input" name="title" value={form.title} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" name="status" value={form.status} onChange={handleChange}>
                {QUOTATION_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Quote date</label>
              <input className="input" type="date" name="issueDate" value={form.issueDate} onChange={handleChange} />
            </div>
          </div>

          <div className="card flush">
            <table className="table items-editor">
              <colgroup>
                <col />
                <col style={{ width: 150 }} />
                <col style={{ width: 90 }} />
                <col style={{ width: 120 }} />
                <col style={{ width: 130 }} />
                <col style={{ width: 120 }} />
                <col style={{ width: 50 }} />
              </colgroup>
              <thead>
                <tr><th>Description *</th><th>Room</th><th>Qty</th><th>Unit</th><th>Rate (₹)</th><th className="text-right">Amount</th><th></th></tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={i}>
                    <td><input className="input" value={item.description} onChange={(e) => changeItem(i, "description", e.target.value)} required /></td>
                    <td><input className="input" value={item.room} onChange={(e) => changeItem(i, "room", e.target.value)} /></td>
                    <td><input className="input" type="number" min="0" step="any" value={item.quantity} onChange={(e) => changeItem(i, "quantity", e.target.value)} required /></td>
                    <td>
                      <select className="input" value={item.unit} onChange={(e) => changeItem(i, "unit", e.target.value)}>
                        {UNITS.map((u) => <option key={u} value={u}>{labelize(u)}</option>)}
                      </select>
                    </td>
                    <td><input className="input" type="number" min="0" step="any" value={item.rate} onChange={(e) => changeItem(i, "rate", e.target.value)} required /></td>
                    <td className="text-right nowrap">{formatMoney((Number(item.quantity) || 0) * (Number(item.rate) || 0))}</td>
                    <td>
                      <button type="button" className="btn btn-ghost btn-sm text-red" onClick={() => removeItem(i)} disabled={items.length === 1} title="Remove row">×</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setItems([...items, { ...EMPTY_ITEM }])}>Add item</button>
          </div>

          <div className="row-between align-end">
            <div className="row-end">
              <div>
                <label className="label">Discount %</label>
                <input className="input w-28" type="number" min="0" max="100" step="any" name="discountPercent" value={form.discountPercent} onChange={handleChange} />
              </div>
              <div>
                <label className="label">GST %</label>
                <select className="input" name="taxRate" value={form.taxRate} onChange={handleChange}>
                  {["0", "5", "12", "18", "28"].map((r) => <option key={r} value={r}>{r}%</option>)}
                </select>
              </div>
            </div>
            <div className="totals">
              <p>Subtotal: {formatMoney(subtotal)}</p>
              {discount > 0 && <p>Discount: - {formatMoney(discount)}</p>}
              <p>GST: {formatMoney(tax)}</p>
              <p className="grand">Total: {formatMoney(total)}</p>
            </div>
          </div>

          <div className="grid-form">
            <div>
              <label className="label">Notes</label>
              <textarea className="input" name="notes" rows="3" value={form.notes} onChange={handleChange}></textarea>
            </div>
          </div>

          <div className="row">
            <button type="submit" className="btn btn-primary">Save quotation</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      )}
    </>
  );
}
