import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { api, getToken, logout, saveUser } from "../api";

const MENU = [
  { heading: "", links: [{ to: "/dashboard", label: "Dashboard" }] },
  {
    heading: "Studio",
    links: [
      { to: "/clients", label: "Clients" },
      { to: "/projects", label: "Projects" },
      { to: "/tasks", label: "Tasks" },
    ],
  },
  { heading: "Finance", links: [{ to: "/quotations", label: "Quotations" }] },
  {
    heading: "Admin",
    links: [
      { to: "/activity", label: "Activity log" },
      { to: "/users", label: "Team" },
    ],
  },
];

export default function Layout() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }
    api("/auth/me")
      .then((res) => {
        saveUser(res.user);
        setUser(res.user);
      })
      .catch((err) => setError(err.message));
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  if (error) {
    return (
      <main className="content stack">
        <p className="alert-error">{error}</p>
        <p><button type="button" className="btn btn-secondary" onClick={handleLogout}>Back to login</button></p>
      </main>
    );
  }
  if (!user) return <p className="loading content">Loading...</p>;

  return (
    <div className="shell">
      <aside className={menuOpen ? "sidebar open" : "sidebar"}>
        <button type="button" className="btn btn-ghost btn-sm sidebar-close" onClick={() => setMenuOpen(false)}>×</button>
        <Link to="/dashboard" className="sidebar-brand">
          <strong>Interior Desk</strong>
          <span>Management System</span>
        </Link>
        <nav>
          {MENU.map((group) => {
            return (
              <div className="nav-group" key={group.heading || "main"}>
                {group.heading && <p className="eyebrow">{group.heading}</p>}
                {group.links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>
      </aside>
      <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)}></div>

      <div className="main-area">
        <header className="topbar">
          <button type="button" className="btn btn-secondary btn-sm menu-btn" onClick={() => setMenuOpen(true)}>Menu</button>
          <div className="topbar-right">
            <span className="user-name">{user.name}</span>
            <Link to="/profile" className="link">Profile</Link>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
