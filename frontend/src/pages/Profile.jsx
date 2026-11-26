import { useState } from "react";
import { api, getUser, saveUser, toast } from "../api";

// shared by staff and the client portal
export default function Profile() {
  const user = getUser();
  const [details, setDetails] = useState({ name: user.name, phone: user.phone || "", designation: user.designation || "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });

  async function saveDetails(e) {
    e.preventDefault();
    const body = { name: details.name, phone: details.phone };
    if (user.role !== "client") body.designation = details.designation;
    try {
      const res = await api("/auth/profile", "PUT", body);
      saveUser(res.user);
      toast("Profile updated");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    try {
      await api("/auth/change-password", "PUT", passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      toast("Password changed");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <div className="narrow stack-lg">
      <div className="page-header">
        <div>
          <h1>My profile</h1>
          <p className="subtitle">{user.email}, {user.role}</p>
        </div>
      </div>

      <form className="card stack" onSubmit={saveDetails}>
        <h2>Details</h2>
        <div className="grid-form">
          <div>
            <label className="label">Name</label>
            <input className="input" value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" type="tel" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} />
          </div>
          {user.role !== "client" && (
            <div>
              <label className="label">Designation</label>
              <input className="input" value={details.designation} onChange={(e) => setDetails({ ...details, designation: e.target.value })} />
            </div>
          )}
        </div>
        <div><button type="submit" className="btn btn-primary">Save</button></div>
      </form>

      <form className="card stack" onSubmit={changePassword}>
        <h2>Change password</h2>
        <div>
          <label className="label">Current password</label>
          <input className="input" type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required />
        </div>
        <div>
          <label className="label">New password</label>
          <input className="input" type="password" minLength="6" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required />
        </div>
        <div><button type="submit" className="btn btn-primary">Change password</button></div>
      </form>
    </div>
  );
}
