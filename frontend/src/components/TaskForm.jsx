import { useEffect, useState } from "react";
import { api, query, toast, toDateInput } from "../api";
import Modal from "./Modal";

// Add / edit task popup, used on the Tasks page and on the project's Tasks tab.
// projectId is given on the project page, so the project dropdown is hidden there.
export default function TaskForm({ task, projectId, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: task ? task.title : "",
    project: task && task.project ? task.project._id || task.project : "",
    assignedTo: task && task.assignedTo ? task.assignedTo._id || task.assignedTo : "",
    status: task ? task.status : "todo",
    priority: task ? task.priority : "medium",
    dueDate: task ? toDateInput(task.dueDate) : "",
    description: task ? task.description || "" : "",
  });
  const [team, setTeam] = useState([]);
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/users/team").then((res) => setTeam(res.data)).catch((err) => setError(err.message));
    if (!projectId) {
      api("/projects" + query({ sort: "-createdAt" })).then((res) => setProjects(res.data)).catch((err) => setError(err.message));
    }
  }, []);

  // one handler for every input: uses the input's name attribute
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const empty = task ? null : undefined; // on edit, null clears a field
    const payload = {
      ...form,
      project: projectId || form.project,
      assignedTo: form.assignedTo || empty,
      dueDate: form.dueDate || empty,
    };
    try {
      if (task) await api("/tasks/" + task._id, "PUT", payload);
      else await api("/tasks", "POST", payload);
      toast(task ? "Task updated" : "Task added");
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal title={task ? "Edit task" : "New task"} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        {error && <p className="alert-error">{error}</p>}
        <div>
          <label className="label">Title</label>
          <input className="input" name="title" value={form.title} onChange={handleChange} required />
        </div>
        {!projectId && (
          <div>
            <label className="label">Project</label>
            <select className="input" name="project" value={form.project} onChange={handleChange} required>
              <option value="">Select project</option>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
            </select>
          </div>
        )}
        <div className="grid-form">
          <div>
            <label className="label">Assigned to</label>
            <select className="input" name="assignedTo" value={form.assignedTo} onChange={handleChange}>
              <option value="">Unassigned</option>
              {team.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Due date</label>
            <input className="input" type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" name="status" value={form.status} onChange={handleChange}>
              <option value="todo">Todo</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <span className="label">Priority</span>
            <div className="radio-group">
              {["low", "medium", "high"].map((p) => (
                <label key={p}>
                  <input type="radio" name="priority" value={p} checked={form.priority === p} onChange={handleChange} /> {p.charAt(0).toUpperCase() + p.slice(1)}
                </label>
              ))}
            </div>
          </div>
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input" name="description" rows="3" value={form.description} onChange={handleChange}></textarea>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save</button>
        </div>
      </form>
    </Modal>
  );
}
