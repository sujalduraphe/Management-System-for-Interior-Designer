import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, formatDate, formatMoney, toast } from "../api";
import Badge from "../components/Badge";

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/clients/" + id).then(setData).catch((err) => setError(err.message));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Delete this client? This cannot be undone.")) return;
    try {
      await api("/clients/" + id, "DELETE");
      toast("Client deleted");
      navigate("/clients");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  if (error) return <p className="alert-error">{error}</p>;
  if (!data) return <p className="loading">Loading...</p>;

  const client = data.data;
  const projects = data.projects;
  const portalUsers = data.portalUsers;
  const a = client.address || {};
  const address = [a.street, a.city, a.state, a.pincode].filter(Boolean).join(", ");

  return (
    <div className="stack-lg">
      <nav className="breadcrumbs">
        <Link to="/clients">Clients</Link><span className="sep">/</span><span className="current">{client.name}</span>
      </nav>

      <div className="page-header">
        <div>
          <h1>{client.name}</h1>
          <p className="subtitle">Client since {formatDate(client.createdAt)}</p>
        </div>
        <div className="actions">
          <Link to={"/projects/new?client=" + id} className="btn btn-primary">+ New project</Link>
          <Link to={"/clients/" + id + "/edit"} className="btn btn-secondary">Edit</Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <h2>Contact</h2>
          <p>Phone: {client.phone}</p>
          <p>Email: {client.email || "-"}</p>
          <p>Address: {address || "-"}</p>
          {client.notes && <p className="mt-2 muted">{client.notes}</p>}
        </div>

        <div className="card span-2">
          <h2>Projects ({projects.length})</h2>
          {projects.length === 0 && <p className="muted">No projects yet.</p>}
          <table className="table">
            <tbody>
              {projects.map((p) => (
                <tr key={p._id}>
                  <td><Link to={"/projects/" + p._id} className="link">{p.title}</Link></td>
                  <td><Badge value={p.status} /></td>
                  <td>{formatMoney(p.budget)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2>Client portal login</h2>
        {portalUsers.map((u) => <p key={u._id}>{u.name} ({u.email})</p>)}
        {portalUsers.length === 0 && (
          <p className="muted">
            No portal login yet. An admin can create one from <Link to={"/users?newClient=" + id} className="link">Team &amp; logins</Link>.
          </p>
        )}
      </div>
    </div>
  );
}
