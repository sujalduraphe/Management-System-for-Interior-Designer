import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatMoney } from "../api";
import Badge from "../components/Badge";

// client portal: list of my quotations
export default function PortalQuotations() {
  const [quotes, setQuotes] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/portal/quotations").then((res) => setQuotes(res.data)).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <div className="page-header"><h1>Quotations</h1></div>

      {error && <p className="alert-error">{error}</p>}
      {!quotes && !error && <p className="loading">Loading...</p>}
      {quotes && quotes.length === 0 && <div className="empty"><p>No quotations yet.</p></div>}

      {quotes && quotes.length > 0 && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr><th>Number</th><th>Title</th><th>Project</th><th className="text-right">Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {quotes.map((q) => (
                <tr key={q._id}>
                  <td><Link to={"/portal/quotations/" + q._id} className="link">{q.quoteNumber}</Link></td>
                  <td>{q.title}</td>
                  <td>{q.project?.title}</td>
                  <td className="text-right">{formatMoney(q.total)}</td>
                  <td><Badge value={q.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
