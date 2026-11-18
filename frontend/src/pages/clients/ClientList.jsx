import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import useDebounce from "../../hooks/useDebounce";
import { formatDate } from "../../utils/format";
import { EmptyState, ErrorMessage, Loading, PageHeader, SearchBar } from "../../components/ui";

export default function ClientList() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const { data, loading, error } = useFetch("/clients", { search: debouncedSearch });

  return (
    <div>
      <PageHeader title="Clients">
        <Link to="/dashboard/clients/new" className="btn-primary">
          Add client
        </Link>
      </PageHeader>
      <div className="mb-3 flex flex-wrap gap-2">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, phone, city..." />
      </div>
      <ErrorMessage message={error} />
      {loading ? (
        <Loading />
      ) : data.data.length === 0 ? (
        <EmptyState message="No clients found." />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>City</th>
                <th>Added</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((client) => (
                <tr key={client._id}>
                  <td>
                    <Link to={`/dashboard/clients/${client._id}`} className="font-medium text-gray-900 hover:text-brand-700">
                      {client.name}
                    </Link>
                  </td>
                  <td>{client.phone}</td>
                  <td>{client.email || "-"}</td>
                  <td>{client.address?.city || "-"}</td>
                  <td>{formatDate(client.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
