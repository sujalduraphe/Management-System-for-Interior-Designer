import { useEffect, useState } from "react";
import { api, formatDate, isOverdue, labelize, query, TASK_STATUSES, toast } from "../api";
import Badge from "../components/Badge";
import TaskForm from "../components/TaskForm";

// "Tasks" tab of the project page
export default function ProjectTasks({ projectId, onChange }) {
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new task, task = edit

  function loadTasks() {
    api("/tasks" + query({ project: projectId, sort: "dueDate" }))
      .then((res) => setTasks(res.data))
      .catch((err) => setError(err.message));
  }

  useEffect(loadTasks, [projectId]);

  function refresh() {
    loadTasks();
    onChange(); // updates the "tasks done" count on the overview
  }

  async function changeStatus(task, status) {
    try {
      await api("/tasks/" + task._id, "PUT", { status });
      refresh();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function handleDelete(task) {
    if (!window.confirm("Delete the task \"" + task.title + "\"?")) return;
    try {
      await api("/tasks/" + task._id, "DELETE");
      toast("Task deleted");
      refresh();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <section>
      <div className="row justify-end mb-3">
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>Add task</button>
      </div>

      {error && <p className="alert-error">{error}</p>}
      {!tasks && !error && <p className="loading">Loading...</p>}
      {tasks && tasks.length === 0 && <div className="empty"><p>No tasks yet.</p></div>}

      {tasks && tasks.length > 0 && (
        <div className="card flush">
          <table className="table">
            <thead>
              <tr><th>Task</th><th>Assigned to</th><th>Priority</th><th>Due</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td>{task.title}</td>
                  <td>{task.assignedTo?.name || "-"}</td>
                  <td><Badge value={task.priority} /></td>
                  <td className={isOverdue(task) ? "text-red" : ""}>{formatDate(task.dueDate)}</td>
                  <td>
                    <select className="input" value={task.status} onChange={(e) => changeStatus(task, e.target.value)}>
                      {TASK_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                    </select>
                  </td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(task)}>Edit</button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(task)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <TaskForm
          task={editing._id ? editing : null}
          projectId={projectId}
          onClose={() => setEditing(null)}
          onSaved={refresh}
        />
      )}
    </section>
  );
}
