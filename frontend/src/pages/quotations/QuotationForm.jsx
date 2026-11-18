import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import useOptions from "../../hooks/useOptions";
import { QUOTATION_STATUSES } from "../../utils/constants";
import { formatMoney, toDateInput, toOptions } from "../../utils/format";
import LineItemsEditor, { emptyItem } from "../../components/billing/LineItemsEditor";
import calculateTotals from "../../components/billing/calculateTotals";
import { Breadcrumbs, ErrorMessage, Input, Loading, Select, Textarea } from "../../components/ui";

export default function QuotationForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const projects = useOptions("/projects", (p) => `${p.title} - ${p.client?.name}`, { sort: "-createdAt" });
  const [form, setForm] = useState({
    project: searchParams.get("project") || "",
    title: "",
    items: [emptyItem()],
    discountPercent: 0,
    taxRate: 18,
    status: "draft",
    issueDate: toDateInput(new Date()),
    notes: "",
    terms: "",
  });
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api.get(`/quotations/${id}`).then((res) => {
      const doc = res.data.data;
      setForm((current) => ({
        ...current,
        ...doc,
        project: doc.project?._id || doc.project,
        items: doc.items,
        issueDate: toDateInput(doc.issueDate),
        notes: doc.notes || "",
        terms: doc.terms || "",
      }));
      setLoading(false);
    });
  }, [id]);

  const totals = calculateTotals(form.items, form.discountPercent, form.taxRate);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      items: form.items.map(({ _id, amount, ...item }) => item),
      terms: form.terms || undefined,
    };
    try {
      const res = id ? await api.put(`/quotations/${id}`, payload) : await api.post("/quotations", payload);
      showToast("Quotation saved");
      navigate(`/dashboard/quotations/${res.data.data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Quotations", to: "/dashboard/quotations" }, { label: id ? "Edit quotation" : "New quotation" }]} />
      <h1 className="mb-4">{id ? "Edit quotation" : "New quotation"}</h1>
      <form onSubmit={handleSubmit} className="card space-y-4">
        <ErrorMessage message={error} />
        <div className="grid gap-3 md:grid-cols-3">
          <Select label="Project *" required placeholder="Select project" options={projects} value={form.project} onChange={set("project")} className="md:col-span-2" />
          <Input label="Title *" required value={form.title} onChange={set("title")} />
          <Select label="Status" options={toOptions(QUOTATION_STATUSES)} value={form.status} onChange={set("status")} />
          <Input label="Quote date" type="date" value={form.issueDate} onChange={set("issueDate")} />
        </div>

        <LineItemsEditor items={form.items} onChange={(items) => setForm({ ...form, items })} />

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex gap-3">
            <Input label="Discount %" type="number" min="0" max="100" step="any" value={form.discountPercent} onChange={set("discountPercent")} className="w-28" />
            <Select label="GST %" options={[0, 5, 12, 18, 28].map((r) => ({ value: r, label: `${r}%` }))} value={form.taxRate} onChange={set("taxRate")} />
          </div>
          <div className="min-w-56 space-y-1 text-right">
            <p>Subtotal: {formatMoney(totals.subtotal)}</p>
            {totals.discountAmount > 0 && <p>Discount: - {formatMoney(totals.discountAmount)}</p>}
            <p>GST: {formatMoney(totals.taxAmount)}</p>
            <p className="text-base font-semibold">Total: {formatMoney(totals.total)}</p>
          </div>
        </div>

        <div className="grid-form">
          <Textarea label="Notes" value={form.notes} onChange={set("notes")} />
          <Textarea label="Terms & conditions (blank = default)" value={form.terms} onChange={set("terms")} />
        </div>

        <div className="flex gap-2">
          <button className="btn-primary">Save quotation</button>
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
