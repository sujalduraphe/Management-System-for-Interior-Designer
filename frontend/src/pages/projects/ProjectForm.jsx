import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import useOptions from "../../hooks/useOptions";
import { DESIGN_STYLES, PRIORITIES, PROJECT_STATUSES, PROPERTY_TYPES, ROOM_SUGGESTIONS } from "../../utils/constants";
import { formatMoney, toDateInput, toOptions } from "../../utils/format";
import {
  Breadcrumbs,
  Checkbox,
  ErrorMessage,
  Input,
  Loading,
  RadioGroup,
  SearchableSelect,
  Select,
  TagInput,
  Textarea,
} from "../../components/ui";

const EMPTY = {
  title: "",
  client: "",
  designer: "",
  propertyType: "apartment",
  style: "modern",
  priority: "medium",
  rooms: [],
  location: "",
  areaSqft: "",
  budget: "",
  status: "enquiry",
  startDate: "",
  endDate: "",
  description: "",
  milestones: [],
};

export default function ProjectForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const clients = useOptions("/clients");
  const team = useOptions("/users/team");
  const [form, setForm] = useState({ ...EMPTY, client: searchParams.get("client") || "" });
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api.get(`/projects/${id}`).then((res) => {
      const p = res.data.data;
      setForm({
        ...EMPTY,
        ...p,
        client: p.client?._id || "",
        designer: p.designer?._id || "",
        areaSqft: p.areaSqft ?? "",
        startDate: toDateInput(p.startDate),
        endDate: toDateInput(p.endDate),
        milestones: p.milestones.map((m) => ({ ...m, dueDate: toDateInput(m.dueDate) })),
      });
      setLoading(false);
    });
  }, [id]);

  const updateMilestone = (index, changes) =>
    setForm({ ...form, milestones: form.milestones.map((m, i) => (i === index ? { ...m, ...changes } : m)) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      designer: form.designer || undefined,
      areaSqft: form.areaSqft === "" ? undefined : form.areaSqft,
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      milestones: form.milestones.filter((m) => m.title.trim()).map((m) => ({ ...m, dueDate: m.dueDate || undefined })),
    };
    try {
      const res = id ? await api.put(`/projects/${id}`, payload) : await api.post("/projects", payload);
      showToast(id ? "Project updated" : "Project created");
      navigate(`/dashboard/projects/${res.data.data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[{ label: "Projects", to: "/dashboard/projects" }, { label: id ? "Edit project" : "New project" }]} />
      <h1 className="mb-4">{id ? "Edit project" : "New project"}</h1>
      <form onSubmit={handleSubmit} className="card space-y-4">
        <ErrorMessage message={error} />
        <div className="grid-form">
          <Input label="Project title" required value={form.title} onChange={set("title")} className="md:col-span-2" />
          <SearchableSelect label="Client *" options={clients} value={form.client} onChange={(client) => setForm({ ...form, client })} placeholder="Search clients..." />
          <Select label="Lead designer" placeholder="Me" options={team} value={form.designer} onChange={set("designer")} />
          <Select label="Property type" options={toOptions(PROPERTY_TYPES)} value={form.propertyType} onChange={set("propertyType")} />
          <Select label="Design style" options={toOptions(DESIGN_STYLES)} value={form.style} onChange={set("style")} />
          <Input label="Location" value={form.location} onChange={set("location")} />
          <Input label="Carpet area (sq ft)" type="number" min="0" value={form.areaSqft} onChange={set("areaSqft")} />
          <Input label="Budget (₹)" type="number" min="0" value={form.budget} onChange={set("budget")} />
          <Select label="Status" options={toOptions(PROJECT_STATUSES)} value={form.status} onChange={set("status")} />
          <Input label="Start date" type="date" value={form.startDate} onChange={set("startDate")} />
          <Input label="Target completion" type="date" value={form.endDate} onChange={set("endDate")} />
        </div>
        <RadioGroup label="Priority" name="priority" options={toOptions(PRIORITIES)} value={form.priority} onChange={(priority) => setForm({ ...form, priority })} />
        <TagInput label="Rooms / areas" value={form.rooms} onChange={(rooms) => setForm({ ...form, rooms })} suggestions={ROOM_SUGGESTIONS} />
        <Textarea label="Description / scope" value={form.description} onChange={set("description")} />

        <div>
          <span className="label">Milestones</span>
          <div className="space-y-2">
            {form.milestones.map((m, index) => (
              <div key={index} className="flex flex-wrap items-center gap-2">
                <input className="input flex-1" placeholder="Milestone" value={m.title} onChange={(e) => updateMilestone(index, { title: e.target.value })} />
                <input className="input w-40" type="date" value={m.dueDate || ""} onChange={(e) => updateMilestone(index, { dueDate: e.target.value })} />
                <Checkbox label="Done" checked={m.completed} onChange={(completed) => updateMilestone(index, { completed })} />
                <button type="button" className="btn-danger btn-sm" onClick={() => setForm({ ...form, milestones: form.milestones.filter((_, i) => i !== index) })}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="btn-secondary btn-sm" onClick={() => setForm({ ...form, milestones: [...form.milestones, { title: "", dueDate: "", completed: false }] })}>
              + Add milestone
            </button>
          </div>
        </div>

        {form.budget && form.areaSqft ? (
          <p className="text-xs text-gray-500">≈ {formatMoney(form.budget / form.areaSqft)} per sq ft</p>
        ) : null}

        <div className="flex gap-2">
          <button className="btn-primary" disabled={!form.client}>
            Save project
          </button>
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
