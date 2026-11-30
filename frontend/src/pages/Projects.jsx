import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, formatMoney, labelize, query } from "../api";
import Badge from "../components/Badge";

export default function Projects() {
  const [projects, setProjects] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      api("/projects" + query({ search }))
        .then((res) => setProjects(res.data))
        .catch((err) => setError(err.message));
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <>
      <div className="page-header">
        <h1>Projects</h1>
        <div className="actions">
          <Link to="/projects/new" className="btn btn-primary">New project</Link>
        </div>
      </div>

      <div className="mb-4">
        <input type="search" className="input search-box" placeholder="Search title or location..." value={search} onChange={(e) => setSearch(e.target.value)} />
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
