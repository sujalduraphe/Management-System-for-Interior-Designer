import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, query, toast } from "../api";
import { exportCSV, exportJSON, readClientsFile } from "../fileUtils";

const CSV_COLUMNS = [
  { key: "name", label: "name" },
  { key: "phone", label: "phone" },
  { key: "email", label: "email" },
  { key: "city", label: "city" },
  { key: "state", label: "state" },
  { key: "pincode", label: "pincode" },
  { key: "notes", label: "notes" },
];

export default function Clients() {
  const [clients, setClients] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);

  function loadClients() {
    api("/clients" + query({ search }))
      .then((res) => setClients(res.data))
      .catch((err) => setError(err.message));
  }

  // wait 400 ms after the user stops typing, then search
  useEffect(() => {
    const timer = setTimeout(loadClients, 400);
    return () => clearTimeout(timer);
  }, [search]);

  /* ----- local file handling: export ----- */
  function handleExportCSV() {
    const rows = clients.map((c) => ({ ...c, city: c.address?.city, state: c.address?.state, pincode: c.address?.pincode }));
    exportCSV(rows, CSV_COLUMNS, "clients.csv");
  }

  function handleExportJSON() {
    const rows = clients.map((c) => ({ name: c.name, phone: c.phone, email: c.email, address: c.address, notes: c.notes }));
    exportJSON(rows, "clients.json");
  }

  /* ----- local file handling: import (FileReader) ----- */
  async function handleImport(e) {
    const file = e.target.files[0];
    e.target.value = ""; // so the same file can be chosen again
    if (!file) return;
    setImporting(true);
    try {
      const rows = await readClientsFile(file);
      let added = 0;
      const failed = [];
      // one POST per client, so one bad row does not stop the others
      for (const row of rows) {
        try {
          await api("/clients", "POST", row);
          added++;
        } catch (err) {
          failed.push((row.name || "(no name)") + ": " + err.message);
        }
      }
      toast(added + " client(s) imported" + (failed.length ? ", " + failed.length + " failed" : ""), failed.length ? "error" : "success");
      if (failed.length) setError("Some rows were not imported - " + failed.join(" | "));
      loadClients();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setImporting(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Clients</h1>
        <div className="actions">
          <button type="button" className="btn btn-secondary" onClick={handleExportCSV} disabled={!clients || clients.length === 0}>Export CSV</button>
          <button type="button" className="btn btn-secondary" onClick={handleExportJSON} disabled={!clients || clients.length === 0}>Export JSON</button>
          <label className="btn btn-secondary">
            {importing ? "Importing..." : "Import CSV / JSON"}
            <input type="file" accept=".csv,.json" hidden onChange={handleImport} disabled={importing} />
          </label>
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
