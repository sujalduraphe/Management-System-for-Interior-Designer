import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import AddressFields from "../../components/forms/AddressFields";
import { Breadcrumbs, ErrorMessage, Input, Loading, Textarea } from "../../components/ui";

export default function ClientForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: {}, notes: "" });
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api.get(`/clients/${id}`).then((res) => {
      const c = res.data.data;
      setForm({ name: c.name, email: c.email || "", phone: c.phone, address: c.address || {}, notes: c.notes || "" });
      setLoading(false);
    });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = id ? await api.put(`/clients/${id}`, form) : await api.post("/clients", form);
      showToast(id ? "Client updated" : "Client added");
      navigate(`/dashboard/clients/${res.data.data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ label: "Clients", to: "/dashboard/clients" }, { label: id ? "Edit client" : "New client" }]} />
      <h1 className="mb-4">{id ? "Edit client" : "New client"}</h1>
      <form onSubmit={handleSubmit} className="card space-y-3">
        <ErrorMessage message={error} />
        <div className="grid-form">
          <Input label="Name" required value={form.name} onChange={set("name")} />
          <Input label="Phone" type="tel" required value={form.phone} onChange={set("phone")} />
          <Input label="Email" type="email" value={form.email} onChange={set("email")} />
        </div>
        <h2>Address</h2>
        <AddressFields value={form.address} onChange={(address) => setForm({ ...form, address })} />
        <Textarea label="Notes" value={form.notes} onChange={set("notes")} />
        <div className="flex gap-2">
          <button className="btn-primary">Save client</button>
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
