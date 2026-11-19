/* =========================================================
   Shared helpers used by every page:
   - backend connection (fetch + JWT)
   - formatting, constants
   - small UI widgets (toast, modal, confirm, badge, file drop)
   ========================================================= */

// Where the Express backend runs. When the pages are opened from the backend itself
// (http://localhost:5050) relative URLs are used, otherwise (e.g. VS Code Live Server)
// requests go to this address. Change it if you change PORT in backend/.env.
const BACKEND_URL = "http://localhost:5050";
const API_ORIGIN = location.origin === BACKEND_URL ? "" : BACKEND_URL;
const API_URL = `${API_ORIGIN}/api`;

/* ---------------- session (token + user in localStorage) ---------------- */
const Auth = {
  token: () => localStorage.getItem("token"),
  user() {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  },
  save(token, user) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
  },
  setUser(user) {
    localStorage.setItem("user", JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
  homeFor: (user) => (user && user.role === "client" ? "portal.html" : "dashboard.html"),
};

/* ---------------- talking to the backend ---------------- */
// api("/clients", { method, body, params, blob })
// body can be a plain object (sent as JSON) or FormData (file uploads)
async function api(path, { method = "GET", body, params, blob = false } = {}) {
  let url = API_URL + path;
  if (params) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") query.append(key, value);
    });
    if (query.toString()) url += (url.includes("?") ? "&" : "?") + query.toString();
  }

  const headers = {};
  const token = Auth.token();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload = body;
  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, { method, headers, body: payload });
  } catch {
    throw new Error("Network error - the backend is not running or cannot be reached");
  }

  // expired / invalid token -> back to login (except the /auth calls, which show their own error)
  if (response.status === 401 && !path.startsWith("/auth/")) {
    Auth.clear();
    location.href = "login.html";
    throw new Error("Session expired, please log in again");
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data.message) message = data.message;
    } catch {
      /* not JSON */
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (blob) return response.blob();
  return response.json();
}
api.get = (path, params) => api(path, { params });
api.post = (path, body) => api(path, { method: "POST", body });
api.put = (path, body) => api(path, { method: "PUT", body });
api.del = (path) => api(path, { method: "DELETE" });

// Protected files (PDFs, documents) need the token, so fetch them as a blob first
async function downloadFile(path, filename) {
  try {
    const blob = await api(path, { blob: true });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    toast(error.message, "error");
  }
}

// Gallery images are public static files served from /uploads
const fileUrl = (folder, filename) => (filename ? `${API_ORIGIN}/uploads/${folder}/${encodeURIComponent(filename)}` : "");

/* ---------------- constants (same as the backend enums) ---------------- */
const PROJECT_STATUSES = ["enquiry", "design", "approved", "in_progress", "on_hold", "completed", "cancelled"];
const PROPERTY_TYPES = ["apartment", "villa", "bungalow", "office", "retail", "restaurant", "hotel", "other"];
const DESIGN_STYLES = ["modern", "contemporary", "minimalist", "traditional", "industrial", "scandinavian", "bohemian", "luxury", "other"];
const PRIORITIES = ["low", "medium", "high"];
const TASK_STATUSES = ["todo", "in_progress", "done"];
const UNITS = ["piece", "set", "sqft", "sqm", "rft", "litre", "kg", "roll", "box", "lumpsum"];
const QUOTATION_STATUSES = ["draft", "sent", "accepted", "rejected"];
const GALLERY_TAGS = ["site_photo", "design", "render", "before", "after", "other"];
const ROLES = ["admin", "designer", "client"];
const ROOM_SUGGESTIONS = ["Living room", "Dining", "Kitchen", "Master bedroom", "Kids bedroom", "Guest bedroom", "Bathroom", "Balcony", "Study", "Pooja room", "Foyer"];
const STAFF = ["admin", "designer"];

/* ---------------- formatting ---------------- */
// Always escape data before putting it into innerHTML
const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

const formatMoney = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";

const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "-";

const labelize = (value) => {
  if (!value) return "-";
  const text = String(value).replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// value for <input type="date"> in local time (toISOString would shift to UTC)
const toDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const isOverdue = (task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done";

/* ---------------- DOM helpers ---------------- */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const param = (name) => new URLSearchParams(location.search).get(name);

const debounce = (fn, delay = 400) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

// <option> tags. items: array of strings, or [{ value, label }]
function optionsHtml(items, selected, placeholder) {
  const list = items.map((item) => (typeof item === "object" ? item : { value: item, label: labelize(item) }));
  return (
    (placeholder !== undefined ? `<option value="">${esc(placeholder)}</option>` : "") +
    list
      .map((o) => `<option value="${esc(o.value)}"${String(o.value) === String(selected ?? "") ? " selected" : ""}>${esc(o.label)}</option>`)
      .join("")
  );
}

// fills <select> from an API list, e.g. fillSelect(el, "/clients", c => c.name, "Select client")
async function fillSelect(select, url, getLabel, placeholder, selected, params = { sort: "name" }) {
  const res = await api.get(url, params);
  select.innerHTML = optionsHtml(
    res.data.map((item) => ({ value: item._id, label: getLabel(item) })),
    selected,
    placeholder
  );
  return res.data;
}

const BADGE_COLORS = {
  green: ["completed", "done", "accepted", "low"],
  blue: ["in_progress", "sent", "approved", "design"],
  amber: ["on_hold", "medium", "enquiry", "todo"],
  red: ["cancelled", "rejected", "overdue", "high"],
};
function badge(value) {
  const color = Object.keys(BADGE_COLORS).find((key) => BADGE_COLORS[key].includes(value));
  return `<span class="badge${color ? ` badge-${color}` : ""}">${esc(labelize(value))}</span>`;
}

function starsHtml(value) {
  return `<div class="stars">${[1, 2, 3, 4, 5].map((s) => `<button type="button" disabled class="${s <= value ? "on" : ""}">★</button>`).join("")}</div>`;
}

const emptyHtml = (message) => `<div class="empty"><p>${esc(message)}</p></div>`;

function showFormError(el, message) {
  el.textContent = message || "";
  el.hidden = !message;
}

// Replace the whole page content with an error message
function pageError(message) {
  const content = document.getElementById("content");
  content.hidden = false;
  content.innerHTML = `<p class="alert-error">${esc(message)}</p>`;
}

/* ---------------- toast messages ---------------- */
function toast(message, type = "success") {
  let box = document.getElementById("toasts");
  if (!box) {
    box = document.createElement("div");
    box.id = "toasts";
    box.className = "toasts";
    document.body.appendChild(box);
  }
  const item = document.createElement("div");
  item.className = `toast${type === "error" ? " error" : ""}`;
  item.innerHTML = `<p></p><button type="button" aria-label="Dismiss">×</button>`;
  item.querySelector("p").textContent = message;
  item.querySelector("button").addEventListener("click", () => item.remove());
  box.appendChild(item);
  setTimeout(() => item.remove(), 3500);
}

// toast that survives a page change: flash("Client saved"); location.href = "..."
function flash(message, type = "success") {
  sessionStorage.setItem("flash", JSON.stringify({ message, type }));
}
document.addEventListener("DOMContentLoaded", () => {
  const pending = sessionStorage.getItem("flash");
  if (!pending) return;
  sessionStorage.removeItem("flash");
  try {
    const { message, type } = JSON.parse(pending);
    toast(message, type);
  } catch {
    /* ignore */
  }
});

/* ---------------- modal (uses the HTML <dialog> element) ---------------- */
// content: a DOM node (e.g. a cloned <template>) or an HTML string
function openModal(title, content, { wide = false } = {}) {
  const dialog = document.createElement("dialog");
  dialog.className = `modal${wide ? " wide" : ""}`;
  dialog.innerHTML = `
    <div class="modal-head"><h2></h2><button type="button" class="btn btn-ghost btn-sm modal-close" aria-label="Close">×</button></div>
    <div class="modal-body"></div>`;
  dialog.querySelector("h2").textContent = title;
  const body = dialog.querySelector(".modal-body");
  if (typeof content === "string") body.innerHTML = content;
  else body.appendChild(content);

  const close = () => dialog.close();
  dialog.querySelector(".modal-close").addEventListener("click", close);
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) close(); // click on the backdrop
  });
  dialog.addEventListener("close", () => dialog.remove());
  document.body.appendChild(dialog);
  dialog.showModal();
  return { dialog, body, close };
}

// Promise<boolean>
function confirmDialog(message = "Are you sure? This cannot be undone.") {
  return new Promise((resolve) => {
    let answered = false;
    const { dialog, body, close } = openModal(
      "Please confirm",
      `<p class="mb-4"></p>
       <div class="modal-actions">
         <button type="button" class="btn btn-secondary" data-no>Cancel</button>
         <button type="button" class="btn btn-danger-solid" data-yes>Yes, continue</button>
       </div>`
    );
    body.querySelector("p").textContent = message;
    body.querySelector("[data-no]").addEventListener("click", close);
    body.querySelector("[data-yes]").addEventListener("click", () => {
      answered = true;
      close();
    });
    dialog.addEventListener("close", () => resolve(answered));
  });
}

/* ---------------- file drop area ---------------- */
// markup: <label class="file-drop"><strong>..</strong><small>..</small><input type="file" hidden></label>
function setupFileDrop(label, onFiles) {
  const input = label.querySelector("input[type=file]");
  input.addEventListener("change", () => {
    const files = Array.from(input.files || []);
    input.value = "";
    if (files.length) onFiles(files);
  });
  label.addEventListener("dragover", (e) => {
    e.preventDefault();
    label.classList.add("dragging");
  });
  label.addEventListener("dragleave", () => label.classList.remove("dragging"));
  label.addEventListener("drop", (e) => {
    e.preventDefault();
    label.classList.remove("dragging");
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) onFiles(input.multiple ? files : files.slice(0, 1));
  });
}

/* ---------------- quotation items table (staff + portal) ---------------- */
function itemsTableHtml(doc) {
  const rows = doc.items
    .map(
      (item, i) => `<tr>
        <td>${i + 1}</td>
        <td>${esc(item.description)}</td>
        <td>${esc(item.room || "-")}</td>
        <td class="text-right">${esc(item.quantity)}</td>
        <td>${esc(labelize(item.unit))}</td>
        <td class="text-right">${formatMoney(item.rate)}</td>
        <td class="text-right">${formatMoney(item.amount)}</td>
      </tr>`
    )
    .join("");
  return `<div class="card flush"><table class="table">
    <thead><tr><th>#</th><th>Description</th><th>Room</th><th class="text-right">Qty</th><th>Unit</th><th class="text-right">Rate</th><th class="text-right">Amount</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr><td colspan="6">Subtotal</td><td>${formatMoney(doc.subtotal)}</td></tr>
      ${doc.discountAmount > 0 ? `<tr><td colspan="6">Discount (${esc(doc.discountPercent)}%)</td><td>- ${formatMoney(doc.discountAmount)}</td></tr>` : ""}
      <tr><td colspan="6">GST (${esc(doc.taxRate)}%)</td><td>${formatMoney(doc.taxAmount)}</td></tr>
      <tr class="bold"><td colspan="6">Total</td><td>${formatMoney(doc.total)}</td></tr>
    </tfoot>
  </table></div>`;
}
