import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, downloadFile, formatDate, formatMoney, imageUrl, labelize, toast } from "../api";
import Badge from "../components/Badge";
import Stars from "../components/Stars";

// client portal: one project
export default function PortalProject() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  function load() {
    api("/portal/projects/" + id).then(setData).catch((err) => setError(err.message));
  }

  useEffect(load, [id]);

  async function sendFeedback(e) {
    e.preventDefault();
    try {
      const res = await api("/portal/projects/" + id + "/feedback", "POST", { rating, comment });
      toast(res.message);
      load();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  if (error) return <p className="alert-error">{error}</p>;
  if (!data) return <p className="loading">Loading...</p>;

  const project = data.data;
  const tasks = data.tasks;
  const designer = project.designer;
  const done = project.status === "completed";
  const feedbackGiven = Boolean(project.feedback?.rating);

  return (
    <div className="stack-lg">
      <nav className="breadcrumbs">
        <Link to="/portal">My projects</Link><span className="sep">/</span><span className="current">{project.title}</span>
      </nav>

      <div className="page-header">
        <div>
          <h1>{project.title}</h1>
          <p className="subtitle">{labelize(project.propertyType)}, {labelize(project.style)}, {project.location}</p>
        </div>
        <div className="actions"><Badge value={project.status} /></div>
      </div>

      <div className="grid-2">
        <div className="card stack">
          <p>Tasks completed: {tasks.done} of {tasks.todo + tasks.in_progress + tasks.done}</p>
          <p className="small muted">
            {formatDate(project.startDate)} - {formatDate(project.endDate)}
            {designer && ", Designer: " + designer.name + " (" + (designer.phone || designer.email) + ")"}
          </p>
        </div>
        <div className="card">
          <h2>Milestones</h2>
          <ul className="list">
            {project.milestones.length === 0 && <li className="muted">No milestones yet.</li>}
            {project.milestones.map((m) => (
              <li className="list-item" key={m._id}>
                <label className="check"><input type="checkbox" disabled checked={m.completed} /> {m.title}</label>
                <span className="small muted">{formatDate(m.dueDate)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {project.gallery.length > 0 && (
        <div className="card">
          <h2>Photos</h2>
          <div className="grid-5">
            {project.gallery.map((image) => (
              <a href={imageUrl(image)} target="_blank" rel="noreferrer" key={image._id}>
                <img className="thumb" src={imageUrl(image)} alt={image.caption || ""} loading="lazy" />
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h2>Quotations</h2>
        <div className="stack">
          {data.quotations.length === 0 && <p className="muted">None yet.</p>}
          {data.quotations.map((q) => (
            <p key={q._id}>
              <Link to={"/portal/quotations/" + q._id} className="link">{q.quoteNumber}</Link> {q.title}, {formatMoney(q.total)} <Badge value={q.status} />
            </p>
          ))}
        </div>
      </div>

      {project.documents.length > 0 && (
        <div className="card">
          <h2>Documents</h2>
          {project.documents.map((doc) => (
            <button
              type="button"
              className="link block"
              key={doc._id}
              onClick={() => downloadFile("/portal/projects/" + id + "/documents/" + doc._id + "/download", doc.originalName)}
            >
              {doc.originalName}
            </button>
          ))}
        </div>
      )}

      {/* feedback only after the project is completed */}
      {done && (
        <div className="card">
          <h2>Your feedback</h2>
          {feedbackGiven ? (
            <div>
              <Stars value={project.feedback.rating} />
              <p>{project.feedback.comment}</p>
            </div>
          ) : (
            <form className="stack" onSubmit={sendFeedback}>
              <div>
                <span className="label">Rating</span>
                <Stars value={rating} onChange={setRating} />
              </div>
              <div>
                <label className="label">Comments</label>
                <textarea className="input" rows="3" value={comment} onChange={(e) => setComment(e.target.value)}></textarea>
              </div>
              <div><button type="submit" className="btn btn-primary">Submit feedback</button></div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
