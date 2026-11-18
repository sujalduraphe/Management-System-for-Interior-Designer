import { Link, useOutletContext } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { formatDate, formatMoney } from "../../utils/format";
import { Badge, EmptyState, Loading } from "../../components/ui";

export default function ProjectBilling() {
  const { project } = useOutletContext();
  const { data, loading } = useFetch("/quotations", { project: project._id });
  if (loading) return <Loading />;

  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <h2>Quotations</h2>
        <Link to={`/dashboard/quotations/new?project=${project._id}`} className="btn-secondary btn-sm">
          New quotation
        </Link>
      </div>
      {data.data.length === 0 ? (
        <EmptyState message="No quotations yet." />
      ) : (
        <table className="table">
          <tbody>
            {data.data.map((q) => (
              <tr key={q._id}>
                <td>
                  <Link to={`/dashboard/quotations/${q._id}`} className="link">
                    {q.quoteNumber}
                  </Link>
                </td>
                <td>{q.title}</td>
                <td>{formatDate(q.issueDate)}</td>
                <td className="text-right">{formatMoney(q.total)}</td>
                <td>
                  <Badge value={q.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
