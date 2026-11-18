import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { downloadFile, fileUrl, getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import { formatDate, formatMoney, labelize } from "../../utils/format";
import { Badge, Breadcrumbs, Checkbox, ErrorMessage, Loading, PageHeader, StarRating, Textarea } from "../../components/ui";

export default function PortalProject() {
  const { id } = useParams();
  const showToast = useToast();
  const { data, loading, error, reload } = useFetch(`/portal/projects/${id}`);
  const [feedback, setFeedback] = useState({ rating: 5, comment: "" });

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  const { data: project, tasks, quotations } = data;
  const totalTasks = tasks.todo + tasks.in_progress + tasks.done;

  const submitFeedback = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/portal/projects/${id}/feedback`, feedback);
      showToast(res.data.message);
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  return (
    <div className="space-y-4">
      <Breadcrumbs items={[{ label: "My projects", to: "/portal" }, { label: project.title }]} />
      <PageHeader title={project.title} subtitle={`${labelize(project.propertyType)}, ${labelize(project.style)}, ${project.location || ""}`}>
        <Badge value={project.status} />
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-3">
          <p>
            Tasks completed: {tasks.done} of {totalTasks}
          </p>
          <p className="text-xs text-gray-600">
            {formatDate(project.startDate)} - {formatDate(project.endDate)}, Designer: {project.designer?.name} ({project.designer?.phone || project.designer?.email})
          </p>
        </div>
        <div className="card">
          <h2 className="mb-2">Milestones</h2>
          {project.milestones.map((m) => (
            <div key={m._id} className="flex justify-between">
              <Checkbox label={m.title} checked={m.completed} onChange={() => {}} />
              <span className="text-xs text-gray-500">{formatDate(m.dueDate)}</span>
            </div>
          ))}
        </div>
      </div>

      {project.gallery.length > 0 && (
        <div className="card">
          <h2 className="mb-2">Photos</h2>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
            {project.gallery.map((img) => (
              <a key={img._id} href={fileUrl("gallery", img.filename)} target="_blank" rel="noreferrer">
                <img src={fileUrl("gallery", img.filename)} alt={img.caption || ""} className="h-28 w-full rounded object-cover" />
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4">
        <div className="card">
          <h2 className="mb-2">Quotations</h2>
          {quotations.map((q) => (
            <p key={q._id}>
              <Link to={`/portal/quotations/${q._id}`} className="link">
                {q.quoteNumber}
              </Link>{" "}
              {q.title}, {formatMoney(q.total)} <Badge value={q.status} />
            </p>
          ))}
          {quotations.length === 0 && <p className="text-gray-500">None yet.</p>}
        </div>
      </div>

      {project.documents.length > 0 && (
        <div className="card">
          <h2 className="mb-2">Documents</h2>
          {project.documents.map((doc) => (
            <button key={doc._id} className="link block" onClick={() => downloadFile(`/portal/projects/${id}/documents/${doc._id}/download`, doc.originalName)}>
              {doc.originalName}
            </button>
          ))}
        </div>
      )}

      {project.status === "completed" && (
        <div className="card">
          <h2 className="mb-2">Your feedback</h2>
          {project.feedback?.rating ? (
            <>
              <StarRating value={project.feedback.rating} />
              <p>{project.feedback.comment}</p>
            </>
          ) : (
            <form onSubmit={submitFeedback} className="space-y-2">
              <StarRating label="Rating" value={feedback.rating} onChange={(rating) => setFeedback({ ...feedback, rating })} />
              <Textarea label="Comments" value={feedback.comment} onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })} />
              <button className="btn-primary">Submit feedback</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
