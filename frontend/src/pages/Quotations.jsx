import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, formatMoney, query } from "../api";
import Badge from "../components/Badge";

export default function Quotations() {
  const [quotes, setQuotes] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      api("/quotations" + query({ search }))
        .then((res) => setQuotes(res.data))
        .catch((err) => setError(err.message));
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <>
      <div className="page-header">
        <h1>Quotations</h1>
        <div className="actions"><Link to="/quotations/new" className="btn btn-primary">New quotation</Link></div>
      </div>

      <div className="mb-3">
        <input type="search" className="input search-box" placeholder="Search quotations..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {error && <p className="alert-error">{error}</p>}
      {!quotes && !error && <p className="loading">Loading...</p>}
      {quotes && quotes.length === 0 && <div className="empty"><p>No quotations found.</p></div>}

      {quotes && quotes.length > 0 && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr><th>Number</th><th>Title</th><th>Client</th><th>Date</th><th className="text-right">Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {quotes.map((q) => (
                <tr key={q._id}>
                  <td className="nowrap">{q.quoteNumber}</td>
                  <td><Link to={"/quotations/" + q._id} className="link">{q.title}</Link></td>
                  <td>{q.client?.name}</td>
                  <td>{formatDate(q.issueDate)}</td>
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
