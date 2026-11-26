import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, formatMoney, labelize, PROJECT_STATUSES, query } from "../api";
import { exportCSV } from "../fileUtils";
import Badge from "../components/Badge";

export default function Projects() {
  const [projects, setProjects] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  // reload when the search text (after a short pause) or the status filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      api("/projects" + query({ search, status }))
        .then((res) => setProjects(res.data))
        .catch((err) => setError(err.message));
    }, 400);
    return () => clearTimeout(timer);
  }, [search, status]);

  // local file handling: download the list as a CSV file
  function handleExport() {
    const rows = projects.map((p) => ({
      title: p.title,
      client: p.client?.name,
      location: p.location,
      type: p.propertyType,
      status: p.status,
      priority: p.priority,
      budget: p.budget,
      deadline: p.endDate ? p.endDate.slice(0, 10) : "",
    }));
    const columns = ["title", "client", "location", "type", "status", "priority", "budget", "deadline"].map((k) => ({ key: k, label: k }));
    exportCSV(rows, columns, "projects.csv");
  }

  return (
    <>
      <div className="page-header">
        <h1>Projects</h1>
        <div className="actions">
          <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={!projects || projects.length === 0}>Export CSV</button>
          <Link to="/projects/new" className="btn btn-primary">New project</Link>
        </div>
      </div>

      <div className="row mb-4">
        <input type="search" className="input search-box" placeholder="Search title or location..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
      </div>

      {error && <p className="alert-error">{error}</p>}
      {!projects && !error && <p className="loading">Loading...</p>}
      {projects && projects.length === 0 && <div className="empty"><p>No projects found.</p></div>}

      {projects && projects.length > 0 && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Client</th>
                <th>Type</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Budget</th>
                <th>Deadline</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p._id}>
                  <td>
                    <Link to={"/projects/" + p._id} className="title-link">{p.title}</Link>
                    <p className="small muted">{p.location}</p>
                  </td>
                  <td>{p.client?.name}</td>
                  <td>{labelize(p.propertyType)}</td>
                  <td><Badge value={p.status} /></td>
                  <td><Badge value={p.priority} /></td>
                  <td>{formatMoney(p.budget)}</td>
                  <td>{formatDate(p.endDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
