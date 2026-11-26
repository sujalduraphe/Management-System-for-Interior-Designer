import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, formatDate, getUser, query, toast } from "../api";
import Badge from "../components/Badge";
import Modal from "../components/Modal";

// Team & logins (admin only)
export default function Users() {
  const me = getUser();
  const [searchParams] = useSearchParams();
  const newClient = searchParams.get("newClient"); // coming from a client page
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(newClient ? {} : null); // null = closed, {} = new, user = edit

  function loadUsers() {
    api("/users" + query({ sort: "name" }))
      .then((res) => setUsers(res.data))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    if (me.role === "admin") loadUsers();
  }, []);

  async function handleDelete(user) {
    if (!window.confirm("Delete the login for " + user.name + "?")) return;
    try {
      await api("/users/" + user._id, "DELETE");
      toast("User deleted");
      loadUsers();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  if (me.role !== "admin") return <p className="alert-error">Only admins can manage users.</p>;

  return (
    <>
      <div className="page-header">
        <h1>Team &amp; logins</h1>
        <div className="actions"><button type="button" className="btn btn-primary" onClick={() => setEditing({})}>New user</button></div>
      </div>

      {error && <p className="alert-error">{error}</p>}
      {!users && !error && <p className="loading">Loading...</p>}

      {users && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Designation / client</th><th>Joined</th><th></th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><Badge value={u.role} /></td>
                  <td>{u.role === "client" ? u.client?.name : u.designation || "-"}</td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(u)}>Edit</button>
                    {u._id !== me.id && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(u)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <UserForm
          user={editing._id ? editing : null}
          defaultClient={editing._id ? "" : newClient || ""}
          onClose={() => setEditing(null)}
          onSaved={loadUsers}
        />
      )}
    </>
  );
}

// popup form for adding / editing a login
function UserForm({ user, defaultClient, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: user ? user.name : "",
    email: user ? user.email : "",
    phone: user ? user.phone || "" : "",
    role: user ? user.role : defaultClient ? "client" : "designer",
    designation: user ? user.designation || "" : "",
    client: user && user.client ? user.client._id : defaultClient,
    password: "",
  });
  const [clients, setClients] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/clients" + query({ sort: "name" })).then((res) => setClients(res.data)).catch((err) => setError(err.message));
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = { ...form, password: form.password || undefined };
    try {
      if (user) await api("/users/" + user._id, "PUT", payload);
      else await api("/users", "POST", payload);
      toast("User saved");
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  const isClient = form.role === "client";

  return (
    <Modal title={user ? "Edit user" : "New user"} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        {error && <p className="alert-error">{error}</p>}
        <div className="grid-form">
          <div>
            <label className="label">Name</label>
            <input className="input" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" name="email" value={form.email} onChange={handleChange} required />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" type="tel" name="phone" value={form.phone} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input" name="role" value={form.role} onChange={handleChange}>
              <option value="admin">Admin</option>
              <option value="designer">Designer</option>
              <option value="client">Client</option>
            </select>
          </div>
          {!isClient && (
            <div>
              <label className="label">Designation</label>
              <input className="input" name="designation" value={form.designation} onChange={handleChange} />
            </div>
          )}
          {isClient && (
            <div className="span-2">
              <label className="label">Client record *</label>
              <select className="input" name="client" value={form.client} onChange={handleChange} required>
                <option value="">Select client</option>
                {clients.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
          )}
        </div>
        <div>
          <label className="label">{user ? "New password (leave blank to keep)" : "Password"}</label>
          <input className="input" type="password" name="password" minLength="6" value={form.password} onChange={handleChange} required={!user} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save</button>
        </div>
      </form>
    </Modal>
  );
}
