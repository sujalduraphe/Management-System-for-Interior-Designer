import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import { formatDate, formatMoney } from "../../utils/format";
import { Badge, Breadcrumbs, ConfirmButton, ErrorMessage, Loading, PageHeader } from "../../components/ui";

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { data, loading, error } = useFetch(`/clients/${id}`);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  const { data: client, projects, portalUsers } = data;
  const address = client.address || {};

  const handleDelete = async () => {
    try {
      await api.delete(`/clients/${id}`);
      showToast("Client deleted");
      navigate("/dashboard/clients");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  return (
    <div className="space-y-4">
      <Breadcrumbs items={[{ label: "Clients", to: "/dashboard/clients" }, { label: client.name }]} />
      <PageHeader title={client.name} subtitle={`Client since ${formatDate(client.createdAt)}`}>
        <Link to={`/dashboard/projects/new?client=${id}`} className="btn-primary">
          + New project
        </Link>
        <Link to={`/dashboard/clients/${id}/edit`} className="btn-secondary">
          Edit
        </Link>
        <ConfirmButton className="btn-danger" onConfirm={handleDelete} />
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card space-y-1">
          <h2 className="mb-2">Contact</h2>
          <p>Phone: {client.phone}</p>
          <p>Email: {client.email || "-"}</p>
          <p>Address: {[address.street, address.city, address.state, address.pincode].filter(Boolean).join(", ") || "-"}</p>
          {client.notes && <p className="pt-2 text-gray-600">{client.notes}</p>}
        </div>

        <div className="card md:col-span-2">
          <h2 className="mb-2">Projects ({projects.length})</h2>
          {projects.length === 0 && <p className="text-gray-500">No projects yet.</p>}
          <table className="table">
            <tbody>
              {projects.map((p) => (
                <tr key={p._id}>
                  <td>
                    <Link to={`/dashboard/projects/${p._id}`} className="link">
                      {p.title}
                    </Link>
                  </td>
                  <td>
                    <Badge value={p.status} />
                  </td>
                  <td>{formatMoney(p.budget)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 className="mb-2">Client portal login</h2>
        {portalUsers.length ? (
          portalUsers.map((u) => (
            <p key={u._id}>
              {u.name} ({u.email})
            </p>
          ))
        ) : (
          <p className="text-gray-500">
            No portal login yet. An admin can create one from{" "}
            <Link to={`/dashboard/users?newClient=${id}`} className="link">
              Team & logins
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}
