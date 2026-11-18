import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import useDebounce from "../../hooks/useDebounce";
import { formatDate, formatMoney } from "../../utils/format";
import { Badge, EmptyState, Loading, PageHeader, SearchBar } from "../../components/ui";

export default function QuotationList() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const { data, loading } = useFetch("/quotations", { search: debouncedSearch });

  return (
    <div>
      <PageHeader title="Quotations">
        <Link to="/dashboard/quotations/new" className="btn-primary">
          New quotation
        </Link>
      </PageHeader>
      <div className="mb-3 flex gap-2">
        <SearchBar value={search} onChange={setSearch} placeholder="Search quotations..." />
      </div>
      {loading ? (
        <Loading />
      ) : data.data.length === 0 ? (
        <EmptyState message="No quotations found." />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Client</th>
                <th>Date</th>
                <th className="text-right">Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((q) => (
                <tr key={q._id}>
                  <td>
                    <Link to={`/dashboard/quotations/${q._id}`} className="link">
                      {q.title}
                    </Link>
                  </td>
                  <td>{q.client?.name}</td>
                  <td>{formatDate(q.issueDate)}</td>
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
