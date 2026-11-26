import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, isOverdue, query, toast } from "../api";
import { exportCSV } from "../fileUtils";
import Badge from "../components/Badge";
import TaskForm from "../components/TaskForm";

export default function Tasks() {
  const [tasks, setTasks] = useState(null);
  const [search, setSearch] = useState("");
  const [hideDone, setHideDone] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new task, task = edit

  function loadTasks() {
    api("/tasks" + query({ search, sort: "dueDate" }))
      .then((res) => setTasks(res.data))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    const timer = setTimeout(loadTasks, 400);
    return () => clearTimeout(timer);
  }, [search]);

  async function toggleDone(task) {
    try {
      await api("/tasks/" + task._id, "PUT", { status: task.status === "done" ? "todo" : "done" });
      loadTasks();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  // local file handling: download the list as a CSV file
  function handleExport() {
    const rows = tasks.map((t) => ({
      title: t.title,
      project: t.project?.title,
      assignedTo: t.assignedTo?.name,
      priority: t.priority,
      status: t.status,
      due: t.dueDate ? t.dueDate.slice(0, 10) : "",
    }));
    const columns = ["title", "project", "assignedTo", "priority", "status", "due"].map((k) => ({ key: k, label: k }));
    exportCSV(rows, columns, "tasks.csv");
  }

  const shown = tasks ? tasks.filter((t) => !hideDone || t.status !== "done") : [];

  return (
    <>
      <div className="page-header">
        <h1>All tasks</h1>
        <div className="actions">
          <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={!tasks || tasks.length === 0}>Export CSV</button>
          <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>Add task</button>
        </div>
      </div>

      <div className="row mb-3">
        <input type="search" className="input search-box" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <label className="check">
          <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /> Hide finished tasks
        </label>
      </div>

      {error && <p className="alert-error">{error}</p>}
      {!tasks && !error && <p className="loading">Loading...</p>}
      {tasks && shown.length === 0 && <div className="empty"><p>No tasks found.</p></div>}

      {tasks && shown.length > 0 && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr><th>Done</th><th>Task</th><th>Project</th><th>Assigned to</th><th>Priority</th><th>Status</th><th>Due</th><th></th></tr>
            </thead>
            <tbody>
              {shown.map((task) => (
                <tr key={task._id}>
                  <td><input type="checkbox" checked={task.status === "done"} onChange={() => toggleDone(task)} /></td>
                  <td>{task.title}</td>
                  <td><Link to={"/projects/" + task.project?._id + "?tab=tasks"} className="link">{task.project?.title}</Link></td>
                  <td>{task.assignedTo?.name || "-"}</td>
                  <td><Badge value={task.priority} /></td>
                  <td><Badge value={task.status} /></td>
                  <td className={isOverdue(task) ? "text-red" : ""}>{formatDate(task.dueDate)}</td>
                  <td><button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(task)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && <TaskForm task={editing._id ? editing : null} onClose={() => setEditing(null)} onSaved={loadTasks} />}
    </>
  );
}
