import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const STAFF_MENU = [
  { heading: "", links: [{ to: "/dashboard", label: "Dashboard", end: true }] },
  {
    heading: "Studio",
    links: [
      { to: "/dashboard/clients", label: "Clients" },
      { to: "/dashboard/projects", label: "Projects" },
      { to: "/dashboard/tasks", label: "Tasks" },
    ],
  },
  {
    heading: "Finance",
    links: [
      { to: "/dashboard/quotations", label: "Quotations" },
    ],
  },
  {
    heading: "Admin",
    links: [{ to: "/dashboard/users", label: "Team & logins", adminOnly: true }],
  },
];

const PORTAL_MENU = [
  {
    heading: "My home",
    links: [
      { to: "/portal", label: "My projects", end: true },
      { to: "/portal/quotations", label: "Quotations" },
    ],
  },
];

function Sidebar({ menu, user, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <Link to="/" className="block px-5 py-5">
        <span className="block text-base font-semibold text-gray-900">Interior Studio</span>
        <span className="text-xs text-gray-500">Management System</span>
      </Link>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {menu.map((group) => {
          const links = group.links.filter((link) => !link.adminOnly || user?.role === "admin");
          if (links.length === 0) return null;
          return (
          <div key={group.heading || "main"}>
            {group.heading && <p className="eyebrow mb-1 px-3">{group.heading}</p>}
            <div className="space-y-0.5">
              {links.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `block rounded px-3 py-1.5 ${isActive ? "bg-gray-200 font-semibold text-gray-900" : "text-gray-700 hover:bg-gray-100"}`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
            </div>
          </div>
          );
        })}
      </nav>
    </div>
  );
}

export default function AppLayout({ portal = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menu = portal ? PORTAL_MENU : STAFF_MENU;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-gray-200 bg-white lg:block">
        <Sidebar menu={menu} user={user} />
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-gray-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-72 bg-white">
            <button className="btn-ghost btn-sm absolute top-5 right-3 text-lg leading-none" onClick={() => setMobileOpen(false)}>
              ×
            </button>
            <Sidebar menu={menu} user={user} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-2.5 md:px-8">
          <button className="btn-secondary btn-sm lg:hidden" onClick={() => setMobileOpen(true)}>
            Menu
          </button>
          <div className="ml-auto flex items-center gap-3">
            <Link to={portal ? "/portal/profile" : "/dashboard/profile"} className="link">
              Profile
            </Link>
            <button onClick={handleLogout} className="btn-secondary btn-sm">
              Logout
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
