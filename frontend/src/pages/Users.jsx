import { useEffect, useState } from "react";
import { api, formatDate, getUser, query, toast } from "../api";
import Modal from "../components/Modal";

export default function Users() {
  const me = getUser();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);

  function loadUsers() {
    api("/users" + query({ sort: "name" }))
      .then((res) => setUsers(res.data))
      .catch((err) => setError(err.message));
  }

  useEffect(loadUsers, []);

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

  return (
    <>
      <div className="page-header">
        <h1>Team</h1>
        <div className="actions"><button type="button" className="btn btn-primary" onClick={() => setEditing({})}>New user</button></div>
      </div>

      {error && <p className="alert-error">{error}</p>}
      {!users && !error && <p className="loading">Loading...</p>}

      {users && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Phone</th><th>Designation</th><th>Joined</th><th></th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || "-"}</td>
                  <td>{u.designation || "-"}</td>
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
        <UserForm user={editing._id ? editing : null} onClose={() => setEditing(null)} onSaved={loadUsers} />
      )}
    </>
  );
}

function UserForm({ user, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: user ? user.name : "",
    email: user ? user.email : "",
    phone: user ? user.phone || "" : "",
    designation: user ? user.designation || "" : "",
    password: "",
  });
  const [error, setError] = useState("");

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
            <label className="label">Designation</label>
            <input className="input" name="designation" value={form.designation} onChange={handleChange} />
          </div>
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
