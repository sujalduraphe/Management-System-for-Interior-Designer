import { useEffect, useState } from "react";
import { api, formatDateTime, query } from "../api";
import Badge from "../components/Badge";

const ENTITIES = ["Client", "Project", "Task", "Quotation", "Expense", "User"];

export default function Activity() {
  const [logs, setLogs] = useState(null);
  const [entity, setEntity] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setLogs(null);
    api("/activity" + query({ entity }))
      .then((res) => setLogs(res.data))
      .catch((err) => setError(err.message));
  }, [entity]);

  const shown = logs ? logs.filter((log) => (log.message || "").toLowerCase().includes(search.toLowerCase())) : [];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Activity log</h1>
          <p className="subtitle">Every add, edit and delete in the studio, newest first</p>
        </div>
      </div>

      <div className="row mb-3">
        <input type="search" className="input search-box" placeholder="Search activity..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input w-auto" value={entity} onChange={(e) => setEntity(e.target.value)}>
          <option value="">All records</option>
          {ENTITIES.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      {error && <p className="alert-error">{error}</p>}
      {!logs && !error && <p className="loading">Loading...</p>}
      {logs && shown.length === 0 && <div className="empty"><p>No activity found.</p></div>}

      {shown.length > 0 && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr><th>When</th><th>Who</th><th>Action</th><th>Record</th><th>Details</th></tr>
            </thead>
            <tbody>
              {shown.map((log) => (
                <tr key={log._id}>
                  <td className="nowrap">{formatDateTime(log.createdAt)}</td>
                  <td>{log.user?.name || "-"}</td>
                  <td><Badge value={log.action} /></td>
                  <td>{log.entity}</td>
                  <td>{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
