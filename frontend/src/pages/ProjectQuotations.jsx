import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, formatMoney, query } from "../api";
import Badge from "../components/Badge";

// "Quotations" tab of the project page
export default function ProjectQuotations({ projectId }) {
  const [quotes, setQuotes] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/quotations" + query({ project: projectId }))
      .then((res) => setQuotes(res.data))
      .catch((err) => setError(err.message));
  }, [projectId]);

  return (
    <section>
      <div className="card">
        <div className="row-between mb-3">
          <h2>Quotations</h2>
          <Link to={"/quotations/new?project=" + projectId} className="btn btn-secondary btn-sm">New quotation</Link>
        </div>
        {error && <p className="alert-error">{error}</p>}
        {!quotes && !error && <p className="loading">Loading...</p>}
        {quotes && quotes.length === 0 && <div className="empty"><p>No quotations yet.</p></div>}
        {quotes && quotes.length > 0 && (
          <table className="table">
            <tbody>
              {quotes.map((q) => (
                <tr key={q._id}>
                  <td><Link to={"/quotations/" + q._id} className="link">{q.quoteNumber}</Link></td>
                  <td>{q.title}</td>
                  <td>{formatDate(q.issueDate)}</td>
                  <td className="text-right">{formatMoney(q.total)}</td>
                  <td><Badge value={q.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
