import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, downloadFile, formatDate, QUOTATION_STATUSES, labelize, toast } from "../api";
import Badge from "../components/Badge";
import ItemsTable from "../components/ItemsTable";

export default function QuotationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");

  function loadQuote() {
    api("/quotations/" + id)
      .then((res) => setQuote(res.data))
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

  if (error) return <p className="alert-error">{error}</p>;
  if (!quote) return <p className="loading">Loading...</p>;

  return (
    <div className="stack-lg">

      <div className="page-header">
        <div>
          <h1>{quote.title}</h1>
          <p className="subtitle">{quote.client?.name}, {quote.project?.title}</p>
        </div>
        <div className="actions">
          <Badge value={quote.status} />
          <button type="button" className="btn btn-secondary" onClick={() => downloadFile("/quotations/" + id + "/pdf", quote.title + ".pdf")}>Download PDF</button>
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


      <ItemsTable quote={quote} />

      <div className="card">
        {quote.notes ? <p><b>Notes:</b> {quote.notes}</p> : <p className="muted">No notes.</p>}
      </div>

      <div>
        <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete quotation</button>
      </div>
    </div>
  );
}
