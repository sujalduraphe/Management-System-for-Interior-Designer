import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { formatDate } from "../../utils/format";
import { Badge, ErrorMessage, Loading } from "../../components/ui";

export default function PortalHome() {
  const { data, loading, error } = useFetch("/portal/overview");
  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="space-y-6">
      <div>
        <h1>Welcome, {data.client.name}</h1>
        <p className="mt-1 text-gray-500">Your projects and quotations</p>
      </div>

      {data.pendingQuotations > 0 && (
        <div className="flex items-center justify-between gap-3 rounded border border-amber-200 bg-amber-50 p-4 text-amber-800">
          <span>
            You have <b>{data.pendingQuotations}</b> quotation(s) waiting for your approval.
          </span>
          <Link to="/portal/quotations" className="btn-primary btn-sm">
            Review now
          </Link>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="grid gap-5 sm:grid-cols-2 xl:col-span-3">
          {data.projects.map((p) => (
            <Link key={p._id} to={`/portal/projects/${p._id}`} className="group overflow-hidden rounded border border-gray-200 bg-white ">
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-gray-900 group-hover:text-brand-700">{p.title}</p>
                  <Badge value={p.status} />
                </div>
                <p className="flex items-center gap-1 text-xs text-gray-500">
                  {p.location}, {formatDate(p.startDate)} - {formatDate(p.endDate)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
