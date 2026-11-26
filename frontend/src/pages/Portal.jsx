import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate } from "../api";
import Badge from "../components/Badge";

// client portal home
export default function Portal() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/portal/overview").then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="alert-error">{error}</p>;
  if (!data) return <p className="loading">Loading...</p>;

  return (
    <div className="stack-xl">
      <div>
        <h1>Welcome, {data.client?.name}</h1>
        <p className="mt-1 muted">Your projects and quotations</p>
      </div>

      {data.pendingQuotations > 0 && (
        <div className="alert-warn">
          <span>You have <b>{data.pendingQuotations}</b> quotation(s) waiting for your approval.</span>
          <Link to="/portal/quotations" className="btn btn-primary btn-sm">Review now</Link>
        </div>
      )}

      <div className="grid-2">
        {data.projects.length === 0 && <p className="muted">No projects yet.</p>}
        {data.projects.map((p) => (
          <Link to={"/portal/projects/" + p._id} className="project-card stack" key={p._id}>
            <div className="row-between">
              <p className="project-card-title">{p.title}</p>
              <Badge value={p.status} />
            </div>
            <p className="small muted">{p.location}, {formatDate(p.startDate)} - {formatDate(p.endDate)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
