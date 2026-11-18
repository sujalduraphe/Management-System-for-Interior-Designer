import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import useFetch from "../../hooks/useFetch";
import useDebounce from "../../hooks/useDebounce";
import { formatDate } from "../../utils/format";
import TaskFormModal from "../../components/forms/TaskFormModal";
import { Badge, EmptyState, Loading, PageHeader, SearchBar } from "../../components/ui";

export default function TaskList() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const debouncedSearch = useDebounce(search);
  const { data, loading, reload } = useFetch("/tasks", { search: debouncedSearch, sort: "dueDate" });

  const toggleDone = async (task, done) => {
    await api.put(`/tasks/${task._id}`, { status: done ? "done" : "todo" });
    reload();
  };

  return (
    <div>
      <PageHeader title="All tasks">
        <button className="btn-primary" onClick={() => setEditing({})}>
          Add task
        </button>
      </PageHeader>
      <div className="mb-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search tasks..." />
      </div>
      {loading ? (
        <Loading />
      ) : data.data.length === 0 ? (
        <EmptyState message="No tasks found." />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Done</th>
                <th>Task</th>
                <th>Project</th>
                <th>Assigned to</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((task) => (
                <tr key={task._id}>
                  <td>
                    <input type="checkbox" checked={task.status === "done"} onChange={(e) => toggleDone(task, e.target.checked)} />
                  </td>
                  <td>{task.title}</td>
                  <td>
                    <Link to={`/dashboard/projects/${task.project?._id}/tasks`} className="link">
                      {task.project?.title}
                    </Link>
                  </td>
                  <td>{task.assignedTo?.name || "-"}</td>
                  <td>
                    <Badge value={task.priority} />
                  </td>
                  <td>
                    <Badge value={task.status} />
                  </td>
                  <td className={task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done" ? "text-red-600" : ""}>{formatDate(task.dueDate)}</td>
                  <td>
                    <button className="btn-secondary btn-sm" onClick={() => setEditing(task)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <TaskFormModal
          task={editing._id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </div>
  );
}
