import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../../api/axios";
import useFetch from "../../hooks/useFetch";
import { TASK_STATUSES } from "../../utils/constants";
import { formatDate, toOptions } from "../../utils/format";
import TaskFormModal from "../../components/forms/TaskFormModal";
import { Badge, ConfirmButton, EmptyState, Loading } from "../../components/ui";

export default function ProjectTasks() {
  const { project, reload: reloadProject } = useOutletContext();
  const { data, loading, reload } = useFetch("/tasks", { project: project._id, sort: "dueDate" });
  const [editing, setEditing] = useState(null);

  if (loading && !data) return <Loading />;
  const tasks = data.data;

  const refresh = () => {
    setEditing(null);
    reload();
    reloadProject();
  };

  const changeStatus = async (taskId, status) => {
    await api.put(`/tasks/${taskId}`, { status });
    refresh();
  };

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <button className="btn-primary" onClick={() => setEditing({})}>
          Add task
        </button>
      </div>
      {tasks.length === 0 ? (
        <EmptyState message="No tasks yet." />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Assigned to</th>
                <th>Priority</th>
                <th>Due</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td>{task.title}</td>
                  <td>{task.assignedTo?.name || "-"}</td>
                  <td>
                    <Badge value={task.priority} />
                  </td>
                  <td className={task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done" ? "text-red-600" : ""}>{formatDate(task.dueDate)}</td>
                  <td>
                    <select className="input py-1" value={task.status} onChange={(e) => changeStatus(task._id, e.target.value)}>
                      {toOptions(TASK_STATUSES).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="space-x-1 whitespace-nowrap">
                    <button className="btn-secondary btn-sm" onClick={() => setEditing(task)}>
                      Edit
                    </button>
                    <ConfirmButton
                      onConfirm={async () => {
                        await api.delete(`/tasks/${task._id}`);
                        refresh();
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <TaskFormModal task={editing._id ? editing : null} projectId={project._id} onClose={() => setEditing(null)} onSaved={refresh} />}
    </div>
  );
}
