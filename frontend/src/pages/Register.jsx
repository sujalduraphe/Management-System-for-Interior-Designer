import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, saveLogin } from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await api("/auth/register", "POST", {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      saveLogin(res.token, res.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="card auth-card">
        <p className="eyebrow">Interior Designer Management System</p>
        <h1>Create your account</h1>
        <form className="stack" onSubmit={handleSubmit}>
          {error && <p className="alert-error">{error}</p>}
          <div>
            <label className="label">Full name</label>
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
            <label className="label">Password</label>
            <input className="input" type="password" name="password" minLength="6" value={form.password} onChange={handleChange} required />
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input className="input" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required />
          </div>
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Creating..." : "Register"}
          </button>
          <p className="text-center small">
            Already have an account? <Link to="/login" className="link">Login</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
