import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { api, getToken, homeFor, logout, saveUser } from "../api";

// Sidebar menu for studio staff (admin + designer)
const STAFF_MENU = [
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
  { heading: "Admin", links: [{ to: "/users", label: "Team & logins", adminOnly: true }] },
];

// Sidebar menu for client logins
const PORTAL_MENU = [
  {
    heading: "My home",
    links: [
      { to: "/portal", label: "My projects" },
      { to: "/portal/quotations", label: "Quotations" },
    ],
  },
];

// Wraps every logged-in page: checks the login, shows the sidebar + top bar,
// and renders the current page in <Outlet />.
export default function Layout({ roles }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }
    // ask the backend who is logged in (also checks the token is still valid)
    api("/auth/me")
      .then((res) => {
        saveUser(res.user);
        if (roles && !roles.includes(res.user.role)) {
          navigate(homeFor(res.user)); // e.g. a client opening a staff page
        } else {
          setUser(res.user);
        }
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

  const menu = user.role === "client" ? PORTAL_MENU : STAFF_MENU;

  return (
    <div className="shell">
      <aside className={menuOpen ? "sidebar open" : "sidebar"}>
        <button type="button" className="btn btn-ghost btn-sm sidebar-close" onClick={() => setMenuOpen(false)}>×</button>
        <Link to={homeFor(user)} className="sidebar-brand">
          <strong>Interior Desk</strong>
          <span>Management System</span>
        </Link>
        <nav>
          {menu.map((group) => {
            const links = group.links.filter((link) => !link.adminOnly || user.role === "admin");
            if (links.length === 0) return null;
            return (
              <div className="nav-group" key={group.heading || "main"}>
                {group.heading && <p className="eyebrow">{group.heading}</p>}
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/portal"}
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
