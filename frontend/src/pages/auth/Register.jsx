import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../api/axios";
import { ErrorMessage, Input } from "../../components/ui";
import AuthCard from "./AuthCard";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return setError("Passwords do not match");
    setBusy(true);
    setError("");
    try {
      const { confirmPassword: _unused, ...payload } = form;
      await register(payload);
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Create your account">
      <form onSubmit={handleSubmit} className="space-y-3">
        <ErrorMessage message={error} />
        <Input label="Full name" required value={form.name} onChange={set("name")} />
        <Input label="Email" type="email" required value={form.email} onChange={set("email")} />
        <Input label="Phone" type="tel" value={form.phone} onChange={set("phone")} />
        <Input label="Password" type="password" required minLength={6} value={form.password} onChange={set("password")} />
        <Input type="password" label="Confirm password" required value={form.confirmPassword} onChange={set("confirmPassword")} />
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Creating..." : "Register"}
        </button>
        <p className="text-center text-xs">
          Already have an account?{" "}
          <Link to="/login" className="link">
            Login
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
