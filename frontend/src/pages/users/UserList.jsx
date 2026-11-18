import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import useOptions from "../../hooks/useOptions";
import { ROLES } from "../../utils/constants";
import { formatDate, toOptions } from "../../utils/format";
import { Badge, ConfirmButton, ErrorMessage, Input, Loading, Modal, PageHeader, Select } from "../../components/ui";

function UserFormModal({ user, defaultClient, onClose, onSaved }) {
  const showToast = useToast();
  const clients = useOptions("/clients");
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    role: user?.role || (defaultClient ? "client" : "designer"),
    designation: user?.designation || "",
    client: user?.client?._id || defaultClient || "",
    password: "",
  });
  const [error, setError] = useState("");
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, password: form.password || undefined };
    try {
      if (user) await api.put(`/users/${user._id}`, payload);
      else await api.post("/users", payload);
      showToast("User saved");
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <Modal title={user ? "Edit user" : "New user"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <ErrorMessage message={error} />
        <div className="grid-form">
          <Input label="Name" required value={form.name} onChange={set("name")} />
          <Input label="Email" type="email" required value={form.email} onChange={set("email")} />
          <Input label="Phone" type="tel" value={form.phone} onChange={set("phone")} />
          <Select label="Role" options={toOptions(ROLES)} value={form.role} onChange={set("role")} />
          {form.role === "client" ? (
            <Select label="Client record *" placeholder="Select client" options={clients} value={form.client} onChange={set("client")} className="md:col-span-2" />
          ) : (
            <Input label="Designation" value={form.designation} onChange={set("designation")} />
          )}
        </div>
        <Input type="password" label={user ? "New password (leave blank to keep)" : "Password"} required={!user} minLength={6} value={form.password} onChange={set("password")} />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary">Save</button>
        </div>
      </form>
    </Modal>
  );
}

export default function UserList() {
  const { user: me } = useAuth();
  const showToast = useToast();
  const [searchParams] = useSearchParams();
  const [editing, setEditing] = useState(null);
  const { data, loading, error, reload } = useFetch(me.role === "admin" ? "/users" : null, { sort: "name" });

  useEffect(() => {
    if (searchParams.get("newClient")) setEditing({ defaultClient: searchParams.get("newClient") });
  }, [searchParams]);

  if (me.role !== "admin") return <ErrorMessage message="Only admins can manage users." />;

  return (
    <div>
      <PageHeader title="Team & logins">
        <button className="btn-primary" onClick={() => setEditing({})}>
          New user
        </button>
      </PageHeader>
      <ErrorMessage message={error} />
      {loading ? (
        <Loading />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Designation / client</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <Badge value={u.role} />
                  </td>
                  <td>{u.role === "client" ? u.client?.name : u.designation || "-"}</td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td className="space-x-1 whitespace-nowrap">
                    <button className="btn-secondary btn-sm" onClick={() => setEditing(u)}>
                      Edit
                    </button>
                    {u._id !== me.id && (
                      <ConfirmButton
                        onConfirm={async () => {
                          try {
                            await api.delete(`/users/${u._id}`);
                            reload();
                          } catch (err) {
                            showToast(getErrorMessage(err), "error");
                          }
                        }}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <UserFormModal
          user={editing._id ? editing : null}
          defaultClient={editing.defaultClient}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </div>
  );
}
