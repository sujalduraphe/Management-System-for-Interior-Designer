import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, downloadFile, toast } from "../api";
import Badge from "../components/Badge";
import ItemsTable from "../components/ItemsTable";

// client portal: one quotation, with accept / reject
export default function PortalQuotation() {
  const { id } = useParams();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");
  const [comment, setComment] = useState("");

  function load() {
    api("/portal/quotations/" + id).then((res) => setQuote(res.data)).catch((err) => setError(err.message));
  }

  useEffect(load, [id]);

  async function respond(decision) {
    try {
      const res = await api("/portal/quotations/" + id + "/respond", "PUT", { decision, comment });
      toast(res.message);
    } catch (err) {
      toast(err.message, "error");
    }
    load();
  }

  if (error) return <p className="alert-error">{error}</p>;
  if (!quote) return <p className="loading">Loading...</p>;

  const yourComment = quote.clientResponse?.comment;

  return (
    <div className="stack-lg">
      <nav className="breadcrumbs">
        <Link to="/portal/quotations">Quotations</Link><span className="sep">/</span><span className="current">{quote.quoteNumber}</span>
      </nav>

      <div className="page-header">
        <div>
          <h1>{quote.quoteNumber} - {quote.title}</h1>
          <p className="subtitle">{quote.project?.title}</p>
        </div>
        <div className="actions">
          <Badge value={quote.status} />
          <button type="button" className="btn btn-secondary" onClick={() => downloadFile("/portal/quotations/" + id + "/pdf", quote.quoteNumber + ".pdf")}>Download PDF</button>
        </div>
      </div>

      <ItemsTable quote={quote} />

      {quote.status === "sent" && (
        <div className="card stack">
          <h2>Your decision</h2>
          <div>
            <label className="label">Comments for the designer (optional)</label>
            <textarea className="input" rows="3" value={comment} onChange={(e) => setComment(e.target.value)}></textarea>
          </div>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => respond("accepted")}>Accept quotation</button>
            <button type="button" className="btn btn-danger" onClick={() => respond("rejected")}>Reject</button>
          </div>
        </div>
      )}

      {yourComment && <p className="card">Your comment: {yourComment}</p>}
    </div>
  );
}
