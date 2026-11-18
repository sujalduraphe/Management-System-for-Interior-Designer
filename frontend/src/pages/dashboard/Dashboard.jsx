import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { formatDate } from "../../utils/format";
import { ErrorMessage, Loading, StatCard } from "../../components/ui";

export default function Dashboard() {
  const { data, loading, error } = useFetch("/dashboard");
  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  const { counts } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1>Dashboard</h1>
        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard/quotations/new" className="btn-secondary">
            New quotation
          </Link>
          <Link to="/dashboard/clients/new" className="btn-secondary">
            Add client
          </Link>
          <Link to="/dashboard/projects/new" className="btn-primary">
            New project
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard label="Active projects" value={counts.activeProjects} hint={`${counts.projects} total`} />
        <StatCard label="Clients" value={counts.clients} />
        <StatCard label="Open tasks" value={counts.openTasks} hint={`${counts.overdueTasks} overdue`} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="card">
          <h2 className="mb-3">Tasks due this week</h2>
          {data.dueTasks.length === 0 && <p className="text-gray-500">Nothing due.</p>}
          <ul className="space-y-2">
            {data.dueTasks.map((t) => {
              const overdue = new Date(t.dueDate) < new Date();
              return (
                <li key={t._id} className="flex items-center justify-between gap-2">
                  <Link to={`/dashboard/projects/${t.project?._id}/tasks`} className="min-w-0 hover:text-brand-700">
                    <p className="truncate">{t.title}</p>
                    <p className="truncate text-xs text-gray-500">{t.project?.title}</p>
                  </Link>
                  <span className={`shrink-0 text-xs ${overdue ? "font-semibold text-red-600" : "text-gray-500"}`}>{formatDate(t.dueDate)}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="card">
          <h2 className="mb-3">Recent activity</h2>
          <ul className="space-y-3">
            {data.recentActivity.map((log) => (
              <li key={log._id}>
                <p className="text-gray-700">{log.message}</p>
                <p className="text-xs text-gray-400">{new Date(log.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
