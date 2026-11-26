import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, CURRENCIES, downloadFile, formatDate, formatDateTime, formatMoney, query, QUOTATION_STATUSES, labelize, toast } from "../api";
import Badge from "../components/Badge";
import ItemsTable from "../components/ItemsTable";

export default function QuotationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");

  // currency converter (Frankfurter API through our backend)
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [converted, setConverted] = useState(null);
  const [convertError, setConvertError] = useState("");

  function loadQuote() {
    api("/quotations/" + id)
      .then((res) => {
        setQuote(res.data);
        setAmount(res.data.total);
      })
      .catch((err) => setError(err.message));
  }

  useEffect(loadQuote, [id]);

  async function changeStatus(status) {
    try {
      const res = await api("/quotations/" + id, "PUT", { status });
      toast(res.message || "Status updated");
    } catch (err) {
      toast(err.message, "error");
    }
    loadQuote();
  }

  async function handleDuplicate() {
    try {
      const res = await api("/quotations/" + id + "/duplicate", "POST");
      toast(res.message);
      navigate("/quotations/" + res.data._id);
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this quotation? This cannot be undone.")) return;
    try {
      const res = await api("/quotations/" + id, "DELETE");
      toast(res.message);
      navigate("/quotations");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function handleConvert(e) {
    e.preventDefault();
    setConverted(null);
    setConvertError("");
    try {
      const res = await api("/external/currency" + query({ amount, from: "INR", to: currency }));
      setConverted(res);
    } catch (err) {
      setConvertError(err.message);
    }
  }

  if (error) return <p className="alert-error">{error}</p>;
  if (!quote) return <p className="loading">Loading...</p>;

  const response = quote.clientResponse;

  return (
    <div className="stack-lg">
      <nav className="breadcrumbs">
        <Link to="/quotations">Quotations</Link><span className="sep">/</span><span className="current">{quote.quoteNumber}</span>
      </nav>

      <div className="page-header">
        <div>
          <h1>{quote.quoteNumber} - {quote.title}</h1>
          <p className="subtitle">{quote.client?.name}, {quote.project?.title}</p>
        </div>
        <div className="actions">
          <Badge value={quote.status} />
          <button type="button" className="btn btn-secondary" onClick={() => downloadFile("/quotations/" + id + "/pdf", quote.quoteNumber + ".pdf")}>Download PDF</button>
          <Link to={"/quotations/" + id + "/edit"} className="btn btn-secondary">Edit</Link>
          <button type="button" className="btn btn-secondary" onClick={handleDuplicate}>Duplicate</button>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <p className="small muted">Date</p>
          <p>{formatDate(quote.issueDate)}</p>
        </div>
        <div className="card">
          <label className="label">Change status</label>
          <select className="input" value={quote.status} onChange={(e) => changeStatus(e.target.value)}>
            {QUOTATION_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
          </select>
        </div>
      </div>

      {response?.respondedAt && (
        <div className="card">
          <b>Client response</b> ({formatDateTime(response.respondedAt)}): {response.comment || "No comment"}
        </div>
      )}

      <ItemsTable quote={quote} />

      <div className="grid-2">
        <div className="card">
          {quote.notes ? <p><b>Notes:</b> {quote.notes}</p> : <p className="muted">No notes.</p>}
        </div>

        <div className="card">
          <h2>Currency converter</h2>
          <form className="row-end" onSubmit={handleConvert}>
            <div>
              <label className="label">Amount (₹)</label>
              <input className="input" type="number" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
            <div>
              <label className="label">To</label>
              <select className="input" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-secondary">Convert</button>
          </form>
          {converted && (
            <p className="mt-2">
              {formatMoney(converted.amount)} = <b>{converted.converted.toLocaleString("en-IN")} {converted.to}</b>{" "}
              <span className="small muted">(rate {converted.rate}, {converted.date})</span>
            </p>
          )}
          {convertError && <p className="alert-error mt-2">{convertError}</p>}
        </div>
      </div>

      <div>
        <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete quotation</button>
      </div>
    </div>
  );
}
