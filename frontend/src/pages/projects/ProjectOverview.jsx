import { useOutletContext } from "react-router-dom";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import { formatDate, formatMoney, labelize } from "../../utils/format";
import { Accordion, Checkbox, StarRating, StatCard } from "../../components/ui";

export default function ProjectOverview() {
  const { project, summary, reload } = useOutletContext();
  const showToast = useToast();
  const totalTasks = summary.tasks.todo + summary.tasks.in_progress + summary.tasks.done;

  const toggleMilestone = async (milestoneId, completed) => {
    const milestones = project.milestones.map((m) => (m._id === milestoneId ? { ...m, completed } : m));
    await api.put(`/projects/${project._id}`, { milestones });
    showToast("Milestone updated");
    reload();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Budget" value={formatMoney(project.budget)} />
        <StatCard label="Tasks done" value={`${summary.tasks.done} of ${totalTasks}`} />
      </div>

      <div className="grid gap-4">
        <div className="card">
          <h2 className="mb-2">Milestones</h2>
          {project.milestones.length === 0 && <p className="text-gray-500">No milestones. Add them from Edit.</p>}
          <ul className="space-y-1">
            {project.milestones.map((m) => (
              <li key={m._id} className="flex justify-between">
                <Checkbox label={m.title} checked={m.completed} onChange={(checked) => toggleMilestone(m._id, checked)} />
                <span className="text-xs text-gray-500">{formatDate(m.dueDate)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Accordion title="Project details" defaultOpen>
        <div className="grid gap-2 md:grid-cols-3">
          <p>Property: {labelize(project.propertyType)}</p>
          <p>Style: {labelize(project.style)}</p>
          <p>Area: {project.areaSqft ? `${project.areaSqft} sq ft` : "-"}</p>
          <p>Designer: {project.designer?.name || "-"}</p>
          <p>Start: {formatDate(project.startDate)}</p>
          <p>Target: {formatDate(project.endDate)}</p>
          <p className="md:col-span-3">Rooms: {project.rooms.join(", ") || "-"}</p>
          {project.description && <p className="text-gray-600 md:col-span-3">{project.description}</p>}
        </div>
      </Accordion>

      {project.feedback?.rating && (
        <div className="card">
          <h2 className="mb-1">Client feedback</h2>
          <StarRating value={project.feedback.rating} />
          <p className="text-gray-600">{project.feedback.comment}</p>
        </div>
      )}
    </div>
  );
}
