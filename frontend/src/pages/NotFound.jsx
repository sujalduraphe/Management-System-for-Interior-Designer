import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="auth-page">
      <div className="text-center stack">
        <h1>Page not found</h1>
        <p><Link to="/" className="link">Go home</Link></p>
      </div>
    </main>
  );
}
