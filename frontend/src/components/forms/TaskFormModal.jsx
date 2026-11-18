import { useState } from "react";
import api, { getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import useOptions from "../../hooks/useOptions";
import { PRIORITIES, TASK_STATUSES } from "../../utils/constants";
import { toDateInput, toOptions } from "../../utils/format";
import { ErrorMessage, Input, Modal, RadioGroup, Select, Textarea } from "../ui";

export default function TaskFormModal({ task, projectId, onClose, onSaved }) {
  const showToast = useToast();
  const projects = useOptions(projectId ? null : "/projects", (p) => p.title, { sort: "-createdAt" });
  const team = useOptions("/users/team");
  const [form, setForm] = useState({
    title: task?.title || "",
    project: projectId || task?.project?._id || task?.project || "",
    assignedTo: task?.assignedTo?._id || task?.assignedTo || "",
    status: task?.status || "todo",
    priority: task?.priority || "medium",
    dueDate: toDateInput(task?.dueDate),
    description: task?.description || "",
  });
  const [error, setError] = useState("");
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, assignedTo: form.assignedTo || undefined, dueDate: form.dueDate || undefined };
      if (task) await api.put(`/tasks/${task._id}`, payload);
      else await api.post("/tasks", payload);
      showToast(task ? "Task updated" : "Task added");
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <Modal title={task ? "Edit task" : "New task"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <ErrorMessage message={error} />
        <Input label="Title" required value={form.title} onChange={set("title")} />
        {!projectId && <Select label="Project" required placeholder="Select project" options={projects} value={form.project} onChange={set("project")} />}
        <div className="grid-form">
          <Select label="Assigned to" placeholder="Unassigned" options={team} value={form.assignedTo} onChange={set("assignedTo")} />
          <Input label="Due date" type="date" value={form.dueDate} onChange={set("dueDate")} />
          <Select label="Status" options={toOptions(TASK_STATUSES)} value={form.status} onChange={set("status")} />
          <RadioGroup label="Priority" name="priority" options={toOptions(PRIORITIES)} value={form.priority} onChange={(priority) => setForm({ ...form, priority })} />
        </div>
        <Textarea label="Description" value={form.description} onChange={set("description")} />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary">Save</button>
        </div>
      </form>
    </Modal>
  );
}
