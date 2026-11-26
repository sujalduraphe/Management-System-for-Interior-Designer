import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, toast } from "../api";

// used for both "New client" (/clients/new) and "Edit client" (/clients/:id/edit)
export default function ClientForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", email: "", street: "", pincode: "", city: "", state: "", notes: "" });
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [pincodeHint, setPincodeHint] = useState("");

  // editing: load the client into the form
  useEffect(() => {
    if (!id) return;
    api("/clients/" + id)
      .then((res) => {
        const c = res.data;
        const a = c.address || {};
        setForm({
          name: c.name,
          phone: c.phone,
          email: c.email || "",
          street: a.street || "",
          pincode: a.pincode || "",
          city: a.city || "",
          state: a.state || "",
          notes: c.notes || "",
        });
        setLoading(false);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // External API: India Post pincode lookup (through our backend) fills city + state
  async function handlePincode(e) {
    const pincode = e.target.value;
    setForm({ ...form, pincode });
    setPincodeHint("");
    if (!/^\d{6}$/.test(pincode)) return;
    setPincodeHint("Looking up pincode...");
    try {
      const res = await api("/external/pincode/" + pincode);
      setForm((old) => ({ ...old, city: res.city, state: res.state }));
      setPincodeHint("Found: " + res.areas.slice(0, 3).join(", "));
    } catch {
      setPincodeHint("Pincode not found - please fill city and state manually");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = {
      name: form.name,
      phone: form.phone,
      email: form.email,
      address: { street: form.street, pincode: form.pincode, city: form.city, state: form.state },
      notes: form.notes,
    };
    try {
      const res = id ? await api("/clients/" + id, "PUT", payload) : await api("/clients", "POST", payload);
      toast(id ? "Client updated" : "Client added");
      navigate("/clients/" + res.data._id);
    } catch (err) {
      setError(err.message);
    }
  }

  const heading = id ? "Edit client" : "New client";

  return (
    <div className="narrow">
      <nav className="breadcrumbs">
        <Link to="/clients">Clients</Link><span className="sep">/</span><span className="current">{heading}</span>
      </nav>
      <h1 className="mb-4">{heading}</h1>

      {loading && !error && <p className="loading">Loading...</p>}
      {loading && error && <p className="alert-error">{error}</p>}

      {!loading && (
        <form className="card stack" onSubmit={handleSubmit}>
          {error && <p className="alert-error">{error}</p>}

          <div className="grid-form">
            <div>
              <label className="label">Name</label>
              <input className="input" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" type="tel" name="phone" value={form.phone} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" name="email" value={form.email} onChange={handleChange} />
            </div>
          </div>

          <h2>Address</h2>
          <div className="grid-form">
            <div className="span-2">
              <label className="label">Street / building</label>
              <input className="input" name="street" value={form.street} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Pincode</label>
              <input className="input" name="pincode" inputMode="numeric" maxLength="6" value={form.pincode} onChange={handlePincode} />
              {pincodeHint && <p className="hint">{pincodeHint}</p>}
            </div>
            <div>
              <label className="label">City</label>
              <input className="input" name="city" value={form.city} onChange={handleChange} />
            </div>
            <div>
              <label className="label">State</label>
              <input className="input" name="state" value={form.state} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea className="input" name="notes" rows="3" value={form.notes} onChange={handleChange}></textarea>
          </div>

          <div className="row">
            <button type="submit" className="btn btn-primary">Save client</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
