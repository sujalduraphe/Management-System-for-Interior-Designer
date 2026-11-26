/* =========================================================
   Shared helpers used by every page:
   - talking to the Express backend with fetch (+ JWT token)
   - saving the login in localStorage
   - formatting money / dates, constants, toast messages
   ========================================================= */

// Backend address. Change VITE_API_URL in frontend/.env if you change PORT in backend/.env
export const BACKEND_URL = import.meta.env.VITE_API_URL || "http://localhost:5050";
const API_URL = BACKEND_URL + "/api";

/* ---------------- login session ---------------- */
export function getToken() {
  return localStorage.getItem("token");
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

export function saveLogin(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function saveUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// client logins go to the portal, staff go to the dashboard
export function homeFor(user) {
  return user && user.role === "client" ? "/portal" : "/dashboard";
}

/* ---------------- calling the backend ---------------- */
// api("/clients")                          -> GET
// api("/clients", "POST", { name: "A" })   -> POST with JSON
// api("/projects/1/gallery", "POST", formData) -> file upload
export async function api(path, method = "GET", body) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  let payload = body;
  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(API_URL + path, { method, headers, body: payload });
  } catch {
    throw new Error("Network error - the backend is not running or cannot be reached");
  }

  // token expired or invalid -> back to the login page.
  // Not for login / register / change-password: there 401 means a wrong password, so the form shows it.
  const passwordForms = ["/auth/login", "/auth/register", "/auth/change-password"];
  if (response.status === 401 && !passwordForms.includes(path)) {
    logout();
    window.location.href = "/login";
    throw new Error("Session expired, please log in again");
  }

  if (!response.ok) {
    let message = "Request failed (" + response.status + ")";
    try {
      const data = await response.json();
      if (data.message) message = data.message;
    } catch {
      // the error was not JSON
    }
    throw new Error(message);
  }

  return response.json();
}

// builds "?search=abc&sort=name", skipping empty values
export function query(params) {
  const search = new URLSearchParams();
  Object.keys(params).forEach((key) => {
    if (params[key] !== undefined && params[key] !== null && params[key] !== "") search.append(key, params[key]);
  });
  const text = search.toString();
  return text ? "?" + text : "";
}

// PDFs and documents need the token, so they are fetched as a Blob and then saved
export async function downloadFile(path, filename) {
  try {
    const response = await fetch(API_URL + path, { headers: { Authorization: "Bearer " + getToken() } });
    if (!response.ok) {
      let message = "Download failed (" + response.status + ")";
      try {
        message = (await response.json()).message || message;
      } catch {
        // not JSON
      }
      throw new Error(message);
    }
    const blob = await response.blob();
    saveBlob(blob, filename);
  } catch (error) {
    toast(error.message, "error");
  }
}

// saves a Blob to the user's computer (used for PDFs and the CSV / JSON exports)
export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// gallery images: Cloudinary URL if uploaded to the cloud, otherwise the local /uploads file
export function imageUrl(image) {
  if (image.url) return image.url;
  return BACKEND_URL + "/uploads/gallery/" + encodeURIComponent(image.filename);
}

/* ---------------- constants (same as the backend) ---------------- */
export const PROJECT_STATUSES = ["enquiry", "design", "approved", "in_progress", "on_hold", "completed", "cancelled"];
export const PROPERTY_TYPES = ["apartment", "villa", "bungalow", "office", "retail", "restaurant", "hotel", "other"];
export const DESIGN_STYLES = ["modern", "contemporary", "minimalist", "traditional", "industrial", "scandinavian", "bohemian", "luxury", "other"];
export const PRIORITIES = ["low", "medium", "high"];
export const TASK_STATUSES = ["todo", "in_progress", "done"];
export const UNITS = ["piece", "set", "sqft", "sqm", "rft", "litre", "kg", "roll", "box", "lumpsum"];
export const QUOTATION_STATUSES = ["draft", "sent", "accepted", "rejected"];
export const GALLERY_TAGS = ["site_photo", "design", "render", "before", "after", "other"];
export const ROOM_SUGGESTIONS = ["Living room", "Dining", "Kitchen", "Master bedroom", "Kids bedroom", "Guest bedroom", "Bathroom", "Balcony", "Study", "Pooja room", "Foyer"];
export const CURRENCIES = ["USD", "EUR", "GBP", "AUD", "CAD", "SGD", "JPY", "CHF"];

/* ---------------- formatting ---------------- */
export function formatMoney(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

// "in_progress" -> "In progress"
export function labelize(value) {
  if (!value) return "-";
  const text = String(value).replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// value for <input type="date"> (yyyy-mm-dd in local time)
export function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

export function isOverdue(task) {
  return task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done";
}

/* ---------------- toast messages ---------------- */
// A small popup in the corner. Plain JavaScript so any page can call toast("Saved").
export function toast(message, type = "success") {
  let box = document.getElementById("toasts");
  if (!box) {
    box = document.createElement("div");
    box.id = "toasts";
    box.className = "toasts";
    document.body.appendChild(box);
  }
  const item = document.createElement("div");
  item.className = type === "error" ? "toast error" : "toast";
  item.innerHTML = "<p></p><button type='button'>×</button>";
  item.querySelector("p").textContent = message;
  item.querySelector("button").onclick = () => item.remove();
  box.appendChild(item);
  setTimeout(() => item.remove(), 3500);
}
