import { useState } from "react";
import api, { getErrorMessage } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Input, PageHeader } from "../../components/ui";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const showToast = useToast();
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone || "", designation: user.designation || "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put("/auth/profile", profile);
      updateUser(res.data.user);
      showToast("Profile updated");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put("/auth/change-password", passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      showToast("Password changed");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader title="My profile" subtitle={`${user.email}, ${user.role}`} />
      <form onSubmit={saveProfile} className="card space-y-3">
        <h2>Details</h2>
        <div className="grid-form">
          <Input label="Name" required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          <Input label="Phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
          {user.role !== "client" && <Input label="Designation" value={profile.designation} onChange={(e) => setProfile({ ...profile, designation: e.target.value })} />}
        </div>
        <button className="btn-primary">Save</button>
      </form>
      <form onSubmit={changePassword} className="card space-y-3">
        <h2>Change password</h2>
        <Input type="password" label="Current password" required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
        <Input type="password" label="New password" required minLength={6} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
        <button className="btn-primary">Change password</button>
      </form>
    </div>
  );
}
