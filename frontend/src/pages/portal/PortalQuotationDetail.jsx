import { useState } from "react";
import { useParams } from "react-router-dom";
import api, { downloadFile, getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import ItemsTable from "../../components/billing/ItemsTable";
import { Badge, Breadcrumbs, ErrorMessage, Loading, PageHeader, Textarea } from "../../components/ui";

export default function PortalQuotationDetail() {
  const { id } = useParams();
  const showToast = useToast();
  const { data, loading, error, reload } = useFetch(`/portal/quotations/${id}`);
  const [comment, setComment] = useState("");

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  const quote = data.data;

  const respond = async (decision) => {
    try {
      const res = await api.put(`/portal/quotations/${id}/respond`, { decision, comment });
      showToast(res.data.message);
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
      reload();
    }
  };

  return (
    <div className="space-y-4">
      <Breadcrumbs items={[{ label: "Quotations", to: "/portal/quotations" }, { label: quote.quoteNumber }]} />
      <PageHeader title={`${quote.quoteNumber} - ${quote.title}`} subtitle={quote.project?.title}>
        <Badge value={quote.status} />
        <button className="btn-secondary" onClick={() => downloadFile(`/portal/quotations/${id}/pdf`, `${quote.quoteNumber}.pdf`)}>
          Download PDF
        </button>
      </PageHeader>
      <ItemsTable doc={quote} />
      <p className="card">
        <b>Terms:</b> {quote.terms}
      </p>
      {quote.status === "sent" && (
        <div className="card space-y-2">
          <h2>Your decision</h2>
          <Textarea label="Comments for the designer (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
          <div className="flex gap-2">
            <button className="btn-primary" onClick={() => respond("accepted")}>
              Accept quotation
            </button>
            <button className="btn-danger" onClick={() => respond("rejected")}>
              Reject
            </button>
          </div>
        </div>
      )}
      {quote.clientResponse?.comment && <p className="card">Your comment: {quote.clientResponse.comment}</p>}
    </div>
  );
}
