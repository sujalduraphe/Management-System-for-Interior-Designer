import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate } from "../api";
import DashboardCharts from "../components/DashboardCharts";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/dashboard").then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="alert-error">{error}</p>;
  if (!data) return <p className="loading">Loading...</p>;

  const counts = data.counts;

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <div className="actions">
          <Link to="/quotations/new" className="btn btn-secondary">New quotation</Link>
          <Link to="/clients/new" className="btn btn-secondary">Add client</Link>
          <Link to="/projects/new" className="btn btn-primary">New project</Link>
        </div>
      </div>

      <div className="stack-xl">
        <section className="grid-3">
          <div className="card stat">
            <p className="stat-label">Active projects</p>
            <p className="stat-value">{counts.activeProjects}</p>
            <p className="stat-hint">{counts.projects} total</p>
          </div>
          <div className="card stat">
            <p className="stat-label">Clients</p>
            <p className="stat-value">{counts.clients}</p>
          </div>
          <div className="card stat">
            <p className="stat-label">Open tasks</p>
            <p className="stat-value">{counts.openTasks}</p>
            <p className="stat-hint">{counts.overdueTasks} overdue</p>
          </div>
        </section>

        {data.charts && <DashboardCharts charts={data.charts} />}

        <section>
          <div className="card">
            <h2 className="mb-3">Tasks due this week</h2>
            <ul className="list">
              {data.dueTasks.length === 0 && <li className="muted">Nothing due.</li>}
              {data.dueTasks.map((task) => {
                const overdue = new Date(task.dueDate) < new Date();
                return (
                  <li className="list-item" key={task._id}>
                    <Link to={"/projects/" + task.project?._id + "?tab=tasks"} className="min-w-0 title-link">
                      <p className="truncate">{task.title}</p>
                      <p className="truncate small muted">{task.project?.title}</p>
                    </Link>
                    <span className={overdue ? "small nowrap bold text-red" : "small nowrap muted"}>{formatDate(task.dueDate)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}
