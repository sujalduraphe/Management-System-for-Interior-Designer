/* =========================================================
   Page guard + sidebar/header for the logged-in pages.
   Every protected page calls:  const user = await initPage({ roles, active })
   ========================================================= */

const STAFF_MENU = [
  { heading: "", links: [{ href: "dashboard.html", key: "dashboard", label: "Dashboard" }] },
  {
    heading: "Studio",
    links: [
      { href: "clients.html", key: "clients", label: "Clients" },
      { href: "projects.html", key: "projects", label: "Projects" },
      { href: "tasks.html", key: "tasks", label: "Tasks" },
    ],
  },
  { heading: "Finance", links: [{ href: "quotations.html", key: "quotations", label: "Quotations" }] },
  { heading: "Admin", links: [{ href: "users.html", key: "users", label: "Team & logins", adminOnly: true }] },
];

const PORTAL_MENU = [
  {
    heading: "My home",
    links: [
      { href: "portal.html", key: "portal", label: "My projects" },
      { href: "portal-quotations.html", key: "portal-quotations", label: "Quotations" },
    ],
  },
];

// never resolves - used while the browser is redirecting
const halt = () => new Promise(() => {});

async function initPage({ roles, active } = {}) {
  if (!Auth.token()) {
    location.replace("login.html");
    return halt();
  }

  // refresh the user from the server (role / name may have changed) and check the token
  let user;
  try {
    const res = await api.get("/auth/me");
    user = res.user;
    Auth.setUser(user);
  } catch (error) {
    if (error.status === 401) {
      Auth.clear();
      location.replace("login.html");
      return halt();
    }
    pageError(error.message);
    return halt();
  }

  if (roles && !roles.includes(user.role)) {
    location.replace(Auth.homeFor(user));
    return halt();
  }

  renderShell(user, active);
  return user;
}

function renderShell(user, active) {
  const menu = user.role === "client" ? PORTAL_MENU : STAFF_MENU;
  const navHtml = menu
    .map((group) => {
      const links = group.links.filter((link) => !link.adminOnly || user.role === "admin");
      if (!links.length) return "";
      return `<div class="nav-group">
        ${group.heading ? `<p class="eyebrow">${esc(group.heading)}</p>` : ""}
        ${links.map((l) => `<a href="${l.href}" class="nav-link${l.key === active ? " active" : ""}">${esc(l.label)}</a>`).join("")}
      </div>`;
    })
    .join("");

  const shell = document.createElement("div");
  shell.className = "shell";
  shell.innerHTML = `
    <aside class="sidebar" id="sidebar">
      <button type="button" class="btn btn-ghost btn-sm sidebar-close" id="sidebar-close" aria-label="Close menu">×</button>
      <a href="${Auth.homeFor(user)}" class="sidebar-brand"><strong>Interior Studio</strong><span>Management System</span></a>
      <nav>${navHtml}</nav>
    </aside>
    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
    <div class="main-area">
      <header class="topbar">
        <button type="button" class="btn btn-secondary btn-sm menu-btn" id="menu-btn">Menu</button>
        <div class="topbar-right">
          <span class="user-name">${esc(user.name)}</span>
          <a href="profile.html" class="link">Profile</a>
          <button type="button" class="btn btn-secondary btn-sm" id="logout-btn">Logout</button>
        </div>
      </header>
    </div>`;

  const content = document.getElementById("content");
  document.body.prepend(shell);
  shell.querySelector(".main-area").appendChild(content);
  content.hidden = false;

  const sidebar = $("#sidebar");
  $("#menu-btn").addEventListener("click", () => sidebar.classList.add("open"));
  $("#sidebar-close").addEventListener("click", () => sidebar.classList.remove("open"));
  $("#sidebar-backdrop").addEventListener("click", () => sidebar.classList.remove("open"));
  $("#logout-btn").addEventListener("click", () => {
    Auth.clear();
    location.href = "login.html";
  });
}
