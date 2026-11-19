const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/auth.routes");
const clientRoutes = require("./routes/client.routes");
const projectRoutes = require("./routes/project.routes");
const taskRoutes = require("./routes/task.routes");
const quotationRoutes = require("./routes/quotation.routes");
const userRoutes = require("./routes/user.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const portalRoutes = require("./routes/portal.routes");
const externalRoutes = require("./routes/external.routes");
const { notFound, errorHandler } = require("./middleware/error.middleware");
const { UPLOAD_ROOT } = require("./utils/fileHelpers");

// the plain HTML/CSS/JS frontend
const FRONTEND_DIR = path.join(__dirname, "..", "..", "frontend");

const app = express();

app.use(
  helmet({
    // uploaded images can also be shown by a frontend on another port (e.g. VS Code Live Server)
    crossOriginResourcePolicy: { policy: "cross-origin" },
    // keep Helmet's default CSP but don't force https, so http://localhost works
    contentSecurityPolicy: { directives: { "upgrade-insecure-requests": null } },
  })
);
// the frontend is served by this server (same origin), but opening the HTML files from
// another local port (Live Server etc.) still works
app.use(
  cors({
    origin: [process.env.CLIENT_URL, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/].filter(Boolean),
    credentials: true,
    exposedHeaders: ["Content-Disposition"],
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.use("/uploads", express.static(UPLOAD_ROOT));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/quotations", quotationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/portal", portalRoutes);
app.use("/api/external", externalRoutes);
app.use("/api", dashboardRoutes);

// frontend pages: /login.html, /dashboard.html ... (also /login, /dashboard)
app.use(express.static(FRONTEND_DIR, { extensions: ["html"] }));

// unknown page -> 404 page (unknown /api and /uploads paths still get the JSON error)
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api") || req.path.startsWith("/uploads")) return next();
  res.status(404).sendFile(path.join(FRONTEND_DIR, "404.html"));
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
