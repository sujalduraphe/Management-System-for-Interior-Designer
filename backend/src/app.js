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

const app = express();

// allow the frontend (different port) to load uploaded images
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
// any localhost port is allowed, so it still works if Vite starts on 5174 instead of 5173
app.use(cors({ origin: [process.env.CLIENT_URL, /^http:\/\/localhost:\d+$/], credentials: true, exposedHeaders: ["Content-Disposition"] }));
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

app.use(notFound);
app.use(errorHandler);

module.exports = app;
