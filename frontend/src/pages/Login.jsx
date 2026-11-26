import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api, getToken, getUser, homeFor, saveLogin } from "../api";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // already logged in -> go home
  if (getToken() && getUser()) return <Navigate to={homeFor(getUser())} />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api("/auth/login", "POST", { email, password });
      saveLogin(res.token, res.user);
      navigate(homeFor(res.user));
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="card auth-card">
        <p className="eyebrow">Interior Designer Management System</p>
        <h1>Login</h1>
        <form className="stack" onSubmit={handleSubmit}>
          {error && <p className="alert-error">{error}</p>}
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input className="input" type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input className="input" type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Logging in..." : "Log in"}
          </button>
          <p className="text-center small">
            New here? <Link to="/register" className="link">Create an account</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
