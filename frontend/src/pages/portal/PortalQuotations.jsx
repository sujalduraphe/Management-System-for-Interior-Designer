import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { formatMoney } from "../../utils/format";
import { Badge, EmptyState, Loading, PageHeader } from "../../components/ui";

export default function PortalQuotations() {
  const { data, loading } = useFetch("/portal/quotations");
  if (loading) return <Loading />;
  return (
    <div>
      <PageHeader title="Quotations" />
      {data.data.length === 0 ? (
        <EmptyState message="No quotations yet." />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Number</th>
                <th>Title</th>
                <th>Project</th>
                <th className="text-right">Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((q) => (
                <tr key={q._id}>
                  <td>
                    <Link to={`/portal/quotations/${q._id}`} className="link">
                      {q.quoteNumber}
                    </Link>
                  </td>
                  <td>{q.title}</td>
                  <td>{q.project?.title}</td>
                  <td className="text-right">{formatMoney(q.total)}</td>
                  <td>
                    <Badge value={q.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
