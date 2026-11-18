import { Link, useNavigate, useParams } from "react-router-dom";
import api, { downloadFile, getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import { QUOTATION_STATUSES } from "../../utils/constants";
import { formatDate, formatDateTime, toOptions } from "../../utils/format";
import ItemsTable from "../../components/billing/ItemsTable";
import CurrencyConverter from "../../components/billing/CurrencyConverter";
import { Badge, Breadcrumbs, ConfirmButton, ErrorMessage, Loading, PageHeader, Select } from "../../components/ui";

export default function QuotationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { data, loading, error, reload } = useFetch(`/quotations/${id}`);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  const { data: quote } = data;

  const run = async (request, success) => {
    try {
      const res = await request();
      showToast(res.data.message || success);
      return res;
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const duplicate = async () => {
    const res = await run(() => api.post(`/quotations/${id}/duplicate`));
    if (res) navigate(`/dashboard/quotations/${res.data.data._id}`);
  };

  return (
    <div className="space-y-4">
      <Breadcrumbs items={[{ label: "Quotations", to: "/dashboard/quotations" }, { label: quote.quoteNumber }]} />
      <PageHeader title={`${quote.quoteNumber} - ${quote.title}`} subtitle={`${quote.client?.name}, ${quote.project?.title}`}>
        <Badge value={quote.status} />
        <button className="btn-secondary" onClick={() => downloadFile(`/quotations/${id}/pdf`, `${quote.quoteNumber}.pdf`)}>
          Download PDF
        </button>
        <Link to={`/dashboard/quotations/${id}/edit`} className="btn-secondary">
          Edit
        </Link>
        <button className="btn-secondary" onClick={duplicate}>
          Duplicate
        </button>
      </PageHeader>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="card">
          <p className="text-xs text-gray-500">Date</p>
          {formatDate(quote.issueDate)}
        </div>
        <div className="card">
          <Select
            label="Change status"
            options={toOptions(QUOTATION_STATUSES)}
            value={quote.status}
            onChange={(e) => run(() => api.put(`/quotations/${id}`, { status: e.target.value }), "Status updated").then(reload)}
          />
        </div>
      </div>

      {quote.clientResponse?.respondedAt && (
        <div className="card">
          <b>Client response</b> ({formatDateTime(quote.clientResponse.respondedAt)}): {quote.clientResponse.comment || "No comment"}
        </div>
      )}

      <ItemsTable doc={quote} />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-2">
          {quote.notes && (
            <p>
              <b>Notes:</b> {quote.notes}
            </p>
          )}
          <p>
            <b>Terms:</b> {quote.terms}
          </p>
        </div>
        <CurrencyConverter amount={quote.total} />
      </div>

      <ConfirmButton
        className="btn-danger"
        onConfirm={async () => {
          const res = await run(() => api.delete(`/quotations/${id}`));
          if (res) navigate("/dashboard/quotations");
        }}
      >
        Delete quotation
      </ConfirmButton>
    </div>
  );
}
