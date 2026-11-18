import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import useDebounce from "../../hooks/useDebounce";
import { formatDate, formatMoney, labelize } from "../../utils/format";
import { Badge, EmptyState, ErrorMessage, Loading, PageHeader, SearchBar } from "../../components/ui";

export default function ProjectList() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const { data, loading, error } = useFetch("/projects", { search: debouncedSearch });

  return (
    <div>
      <PageHeader title="Projects">
        <Link to="/dashboard/projects/new" className="btn-primary">
          New project
        </Link>
      </PageHeader>
      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={(value) => {
            setSearch(value);
           
          }}
          placeholder="Search title or location..."
        />
      </div>

      <ErrorMessage message={error} />
      {loading ? (
        <Loading />
      ) : data.data.length === 0 ? (
        <EmptyState message="No projects found." />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Client</th>
                <th>Type</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Budget</th>
                <th>Deadline</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((p) => (
                <tr key={p._id}>
                  <td>
                    <Link to={`/dashboard/projects/${p._id}`} className="font-medium text-gray-900 hover:text-brand-700">
                      {p.title}
                    </Link>
                    <p className="text-xs text-gray-500">{p.location}</p>
                  </td>
                  <td>{p.client?.name}</td>
                  <td>{labelize(p.propertyType)}</td>
                  <td>
                    <Badge value={p.status} />
                  </td>
                  <td>
                    <Badge value={p.priority} />
                  </td>
                  <td>{formatMoney(p.budget)}</td>
                  <td>{formatDate(p.endDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
