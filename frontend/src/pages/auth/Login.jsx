import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../api/axios";
import { homePathFor } from "../../components/layout/ProtectedRoute";
import { ErrorMessage, Input } from "../../components/ui";
import AuthCard from "./AuthCard";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homePathFor(user)} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const loggedIn = await login(form.email, form.password);
      navigate(homePathFor(loggedIn));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Login">
      <form onSubmit={handleSubmit} className="space-y-3">
        <ErrorMessage message={error} />
        <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Logging in..." : "Log in"}
        </button>
        <p className="text-center text-xs">
          New here?{" "}
          <Link to="/register" className="link">
            Create an account
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
