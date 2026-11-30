import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, query } from "../api";

export default function Clients() {
  const [clients, setClients] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  function loadClients() {
    api("/clients" + query({ search }))
      .then((res) => setClients(res.data))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    const timer = setTimeout(loadClients, 400);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <>
      <div className="page-header">
        <h1>Clients</h1>
        <div className="actions">
          <Link to="/clients/new" className="btn btn-primary">Add client</Link>
        </div>
      </div>

      <div className="mb-3">
        <input type="search" className="input search-box" placeholder="Search name, phone, city..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {error && <p className="alert-error mb-3">{error}</p>}
      {!clients && !error && <p className="loading">Loading...</p>}
      {clients && clients.length === 0 && <div className="empty"><p>No clients found.</p></div>}

      {clients && clients.length > 0 && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>City</th>
                <th>Added</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c._id}>
                  <td><Link to={"/clients/" + c._id} className="title-link">{c.name}</Link></td>
                  <td>{c.phone}</td>
                  <td>{c.email || "-"}</td>
                  <td>{c.address?.city || "-"}</td>
                  <td>{formatDate(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
