import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, DESIGN_STYLES, formatMoney, labelize, PROJECT_STATUSES, PROPERTY_TYPES, query, ROOM_SUGGESTIONS, toast, toDateInput } from "../api";

const EMPTY_FORM = {
  title: "",
  client: "",
  designer: "",
  propertyType: "apartment",
  style: "modern",
  location: "",
  areaSqft: "",
  budget: "",
  status: "enquiry",
  startDate: "",
  endDate: "",
  priority: "medium",
  description: "",
};

// used for both /projects/new and /projects/:id/edit
export default function ProjectForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ ...EMPTY_FORM, client: searchParams.get("client") || "" });
  const [rooms, setRooms] = useState([]);
  const [roomInput, setRoomInput] = useState("");
  const [milestones, setMilestones] = useState([]);
  const [clients, setClients] = useState([]);
  const [team, setTeam] = useState([]);
  const [clientSearch, setClientSearch] = useState("");
  const [showClientList, setShowClientList] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // load the dropdown lists, and the project when editing
  useEffect(() => {
    async function load() {
      try {
        const clientRes = await api("/clients" + query({ sort: "name" }));
        const teamRes = await api("/users/team");
        setClients(clientRes.data);
        setTeam(teamRes.data);
        if (id) {
          const p = (await api("/projects/" + id)).data;
          setForm({
            title: p.title,
            client: p.client?._id || "",
            designer: p.designer?._id || "",
            propertyType: p.propertyType,
            style: p.style,
            location: p.location || "",
            areaSqft: p.areaSqft ?? "",
            budget: p.budget ?? "",
            status: p.status,
            startDate: toDateInput(p.startDate),
            endDate: toDateInput(p.endDate),
            priority: p.priority,
            description: p.description || "",
          });
          setRooms(p.rooms || []);
          setMilestones(p.milestones.map((m) => ({ ...m, dueDate: toDateInput(m.dueDate) })));
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  /* ----- searchable client dropdown ----- */
  const selectedClient = clients.find((c) => c._id === form.client);
  const matchingClients = clients.filter((c) => c.name.toLowerCase().includes(clientSearch.toLowerCase()));

  function pickClient(client) {
    setForm({ ...form, client: client._id });
    setShowClientList(false);
    setClientSearch("");
  }

  /* ----- rooms (tag input) ----- */
  function addRoom() {
    const room = roomInput.trim();
    if (room && !rooms.includes(room)) setRooms([...rooms, room]);
    setRoomInput("");
  }

  function handleRoomKey(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addRoom();
    }
  }

  /* ----- milestones (list of rows) ----- */
  function addMilestone() {
    setMilestones([...milestones, { title: "", dueDate: "", completed: false }]);
  }

  function changeMilestone(index, field, value) {
    const copy = [...milestones];
    copy[index] = { ...copy[index], [field]: value };
    setMilestones(copy);
  }

  function removeMilestone(index) {
    setMilestones(milestones.filter((m, i) => i !== index));
  }

  /* ----- save ----- */
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const allRooms = roomInput.trim() && !rooms.includes(roomInput.trim()) ? [...rooms, roomInput.trim()] : rooms;
    const payload = {
      ...form,
      designer: form.designer || undefined,
      rooms: allRooms,
      areaSqft: form.areaSqft === "" ? undefined : Number(form.areaSqft),
      budget: form.budget === "" ? 0 : Number(form.budget),
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      milestones: milestones
        .filter((m) => m.title.trim() !== "")
        .map((m) => ({ ...m, title: m.title.trim(), dueDate: m.dueDate || undefined })),
    };
    try {
      const res = id ? await api("/projects/" + id, "PUT", payload) : await api("/projects", "POST", payload);
      toast(id ? "Project updated" : "Project created");
      navigate("/projects/" + res.data._id);
    } catch (err) {
      setError(err.message);
    }
  }

  const heading = id ? "Edit project" : "New project";
  const perSqft = Number(form.budget) && Number(form.areaSqft) ? Number(form.budget) / Number(form.areaSqft) : 0;

  return (
    <div className="medium">
      <nav className="breadcrumbs">
        <Link to="/projects">Projects</Link><span className="sep">/</span><span className="current">{heading}</span>
      </nav>
      <h1 className="mb-4">{heading}</h1>

      {loading && !error && <p className="loading">Loading...</p>}
      {loading && error && <p className="alert-error">{error}</p>}

      {!loading && (
        <form className="card stack-lg" onSubmit={handleSubmit}>
          {error && <p className="alert-error">{error}</p>}

          <div className="grid-form">
            <div className="span-2">
              <label className="label">Project title</label>
              <input className="input" name="title" value={form.title} onChange={handleChange} required />
            </div>

            <div>
              <label className="label">Client *</label>
              {/* searchable dropdown: type to filter, click a name to pick */}
              <div className="search-select">
                <input
                  className="input"
                  placeholder="Search clients..."
                  autoComplete="off"
                  value={showClientList ? clientSearch : selectedClient ? selectedClient.name : ""}
                  onFocus={() => setShowClientList(true)}
                  onBlur={() => setTimeout(() => setShowClientList(false), 150)}
                  onChange={(e) => setClientSearch(e.target.value)}
                />
                {showClientList && (
                  <ul>
                    {matchingClients.length === 0 && <li className="none">No matches</li>}
                    {matchingClients.map((c) => (
                      <li key={c._id} className={c._id === form.client ? "selected" : ""} onMouseDown={() => pickClient(c)}>
                        {c.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div>
              <label className="label">Lead designer</label>
              <select className="input" name="designer" value={form.designer} onChange={handleChange}>
                <option value="">Me</option>
                {team.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </div>

            <div>
              <label className="label">Property type</label>
              <select className="input" name="propertyType" value={form.propertyType} onChange={handleChange}>
                {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{labelize(t)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Design style</label>
              <select className="input" name="style" value={form.style} onChange={handleChange}>
                {DESIGN_STYLES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
              </select>
            </div>

            <div>
              <label className="label">Location</label>
              <input className="input" name="location" value={form.location} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Carpet area (sq ft)</label>
              <input className="input" type="number" min="0" name="areaSqft" value={form.areaSqft} onChange={handleChange} />
            </div>

            <div>
              <label className="label">Budget (₹)</label>
              <input className="input" type="number" min="0" name="budget" value={form.budget} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" name="status" value={form.status} onChange={handleChange}>
                {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
              </select>
            </div>

            <div>
              <label className="label">Start date</label>
              <input className="input" type="date" name="startDate" value={form.startDate} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Target completion</label>
              <input className="input" type="date" name="endDate" value={form.endDate} onChange={handleChange} />
            </div>
          </div>

          <div>
            <span className="label">Priority</span>
            <div className="radio-group">
              {["low", "medium", "high"].map((p) => (
                <label key={p}>
                  <input type="radio" name="priority" value={p} checked={form.priority === p} onChange={handleChange} /> {labelize(p)}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Rooms / areas</label>
            <div className="tag-input">
              {rooms.map((room) => (
                <span className="tag" key={room}>
                  <span>{room}</span>
                  <button type="button" onClick={() => setRooms(rooms.filter((r) => r !== room))}>×</button>
                </span>
              ))}
              <input
                list="room-suggestions"
                placeholder="Type and press Enter"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                onKeyDown={handleRoomKey}
                onBlur={addRoom}
              />
            </div>
            <datalist id="room-suggestions">
              {ROOM_SUGGESTIONS.map((r) => <option key={r} value={r} />)}
            </datalist>
          </div>

          <div>
            <label className="label">Description / scope</label>
            <textarea className="input" name="description" rows="3" value={form.description} onChange={handleChange}></textarea>
          </div>

          <div>
            <span className="label">Milestones</span>
            <div className="stack">
              {milestones.map((m, i) => (
                <div className="milestone-row" key={m._id || i}>
                  <input className="input grow" placeholder="Milestone" value={m.title} onChange={(e) => changeMilestone(i, "title", e.target.value)} />
                  <input className="input" type="date" value={m.dueDate} onChange={(e) => changeMilestone(i, "dueDate", e.target.value)} />
                  <label className="check">
                    <input type="checkbox" checked={m.completed} onChange={(e) => changeMilestone(i, "completed", e.target.checked)} /> Done
                  </label>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeMilestone(i)}>Remove</button>
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-secondary btn-sm mt-2" onClick={addMilestone}>+ Add milestone</button>
          </div>

          {perSqft > 0 && <p className="small muted">≈ {formatMoney(perSqft)} per sq ft</p>}

          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={!form.client}>Save project</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
