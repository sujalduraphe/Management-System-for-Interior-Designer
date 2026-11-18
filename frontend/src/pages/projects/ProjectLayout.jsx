import { Link, Outlet, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import { formatDate, labelize } from "../../utils/format";
import { Badge, Breadcrumbs, ConfirmButton, ErrorMessage, Loading, Tabs } from "../../components/ui";

export default function ProjectLayout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { data, loading, error, reload } = useFetch(`/projects/${id}`);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  const project = data.data;

  const handleDelete = async () => {
    try {
      await api.delete(`/projects/${id}`);
      showToast("Project deleted");
      navigate("/dashboard/projects");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const base = `/dashboard/projects/${id}`;
  return (
    <div>
      <Breadcrumbs items={[{ label: "Dashboard", to: "/dashboard" }, { label: "Projects", to: "/dashboard/projects" }, { label: project.title }]} />
      <div className="card mb-6 overflow-hidden p-0">
        <div className="flex flex-wrap items-end justify-between gap-4 p-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1>{project.title}</h1>
              <Badge value={project.status} />
              <Badge value={project.priority} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-gray-500">
              <span className="flex items-center gap-1.5">
                {project.client?.name}
              </span>
              <span className="flex items-center gap-1">
                {project.location || "No location"}
              </span>
              <span className="flex items-center gap-1">
                {formatDate(project.startDate)} - {formatDate(project.endDate)}
              </span>
              <span>
                {labelize(project.propertyType)}, {labelize(project.style)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to={`${base}/edit`} className="btn-secondary">
              Edit
            </Link>
            <ConfirmButton className="btn-danger" message="Delete this project with its tasks and quotations?" onConfirm={handleDelete} />
          </div>
        </div>
      </div>
      <Tabs
        tabs={[
          { to: base, label: "Overview", end: true },
          { to: `${base}/tasks`, label: "Tasks" },
          { to: `${base}/gallery`, label: "Gallery & files" },
          { to: `${base}/billing`, label: "Quotations" },
        ]}
      />
      <Outlet context={{ project, summary: data.summary, reload }} />
    </div>
  );
}
