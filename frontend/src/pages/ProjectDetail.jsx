import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, formatDate, formatMoney, labelize, toast } from "../api";
import Badge from "../components/Badge";
import Stars from "../components/Stars";
import ProjectTasks from "./ProjectTasks";
import ProjectGallery from "./ProjectGallery";
import ProjectQuotations from "./ProjectQuotations";
import ProjectExpenses from "./ProjectExpenses";
import BudgetBar from "../components/BudgetBar";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "tasks", label: "Tasks" },
  { key: "expenses", label: "Expenses" },
  { key: "gallery", label: "Gallery & files" },
  { key: "billing", label: "Quotations" },
];

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "overview";

  const [project, setProject] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  function loadProject() {
    api("/projects/" + id)
      .then((res) => {
        setProject(res.data);
        setSummary(res.summary);
      })
      .catch((err) => setError(err.message));
  }

  useEffect(loadProject, [id]);

  async function handleDelete() {
    if (!window.confirm("Delete this project with its tasks and quotations?")) return;
    try {
      await api("/projects/" + id, "DELETE");
      toast("Project deleted");
      navigate("/projects");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  if (error) return <p className="alert-error">{error}</p>;
  if (!project) return <p className="loading">Loading...</p>;

  const t = summary.tasks;

  return (
    <>
      <nav className="breadcrumbs">
        <Link to="/dashboard">Dashboard</Link><span className="sep">/</span>
        <Link to="/projects">Projects</Link><span className="sep">/</span>
        <span className="current">{project.title}</span>
      </nav>

      <div className="card project-head">
        <div className="min-w-0">
          <div className="row">
            <h1>{project.title}</h1>
            <Badge value={project.status} /> <Badge value={project.priority} />
          </div>
          <div className="project-meta">
            <span>{project.client?.name}</span>
            <span>{project.location || "No location"}</span>
            <span>{formatDate(project.startDate)} - {formatDate(project.endDate)}</span>
            <span>{labelize(project.propertyType)}, {labelize(project.style)}</span>
          </div>
        </div>
        <div className="row">
          <Link to={"/projects/" + id + "/edit"} className="btn btn-secondary">Edit</Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      <nav className="tabs">
        {TABS.map((item) => (
          <a
            key={item.key}
            href={"?tab=" + item.key}
            className={tab === item.key ? "tab active" : "tab"}
            onClick={(e) => {
              e.preventDefault();
              setSearchParams({ tab: item.key });
            }}
          >
            {item.label}
          </a>
        ))}
      </nav>

      {tab === "overview" && (
        <section className="stack-lg">
          <div className="grid-3">
            <div className="card stat">
              <p className="stat-label">Budget</p>
              <p className="stat-value">{formatMoney(project.budget)}</p>
            </div>
            <div className="card stat">
              <p className="stat-label">Spent</p>
              <p className="stat-value">{formatMoney(summary.expenses.total)}</p>
              <p className="stat-hint">{summary.expenses.count} expense(s)</p>
            </div>
            <div className="card stat">
              <p className="stat-label">Tasks done</p>
              <p className="stat-value">{t.done} of {t.todo + t.in_progress + t.done}</p>
            </div>
          </div>

          <div className="card">
            <h2>Budget usage</h2>
            <BudgetBar budget={project.budget} spent={summary.expenses.total} />
          </div>

          <div className="card">
            <h2>Milestones</h2>
            {project.milestones.length === 0 && <p className="muted">No milestones. Add them from Edit.</p>}
            <ul className="list">
              {project.milestones.map((m) => (
                <li className="list-item" key={m._id}>
                  <label className="check"><input type="checkbox" checked={m.completed} disabled /> {m.title}</label>
                  <span className="small muted">{formatDate(m.dueDate)}</span>
                </li>
              ))}
            </ul>
          </div>

          <details className="accordion" open>
            <summary>Project details</summary>
            <div className="accordion-body grid-3">
              <p>Property: {labelize(project.propertyType)}</p>
              <p>Style: {labelize(project.style)}</p>
              <p>Area: {project.areaSqft ? project.areaSqft + " sq ft" : "-"}</p>
              <p>Designer: {project.designer?.name || "-"}</p>
              <p>Start: {formatDate(project.startDate)}</p>
              <p>Target: {formatDate(project.endDate)}</p>
              <p className="span-3">Rooms: {project.rooms.join(", ") || "-"}</p>
              {project.description && <p className="span-3 muted">{project.description}</p>}
            </div>
          </details>

          {project.feedback?.rating && (
            <div className="card">
              <h2>Client feedback</h2>
              <Stars value={project.feedback.rating} />
              <p className="muted">{project.feedback.comment}</p>
            </div>
          )}
        </section>
      )}

      {tab === "tasks" && <ProjectTasks projectId={id} onChange={loadProject} />}
      {tab === "expenses" && <ProjectExpenses project={project} onChange={loadProject} />}
      {tab === "gallery" && <ProjectGallery project={project} onChange={loadProject} />}
      {tab === "billing" && <ProjectQuotations projectId={id} />}
    </>
  );
}
