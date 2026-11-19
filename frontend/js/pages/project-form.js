(async () => {
  await initPage({ roles: STAFF, active: "projects" });
  const id = param("id");
  const form = $("#project-form");
  const f = form.elements;
  const errorBox = $("#form-error");
  const saveBtn = $("#save-btn");
  let rooms = [];

  $("#cancel-btn").addEventListener("click", () => history.back());
  $("#room-suggestions").innerHTML = ROOM_SUGGESTIONS.map((r) => `<option value="${esc(r)}"></option>`).join("");

  /* ---------- searchable client dropdown ---------- */
  let clientOptions = [];
  const clientBox = $("#client-select");
  const clientSearch = $("#client-search");
  const clientList = clientBox.querySelector("ul");

  const setClient = (value) => {
    f.client.value = value || "";
    const selected = clientOptions.find((o) => o.value === value);
    clientSearch.value = selected ? selected.label : "";
    saveBtn.disabled = !f.client.value;
  };
  const renderClientList = () => {
    const query = clientSearch.value.toLowerCase();
    const matches = clientOptions.filter((o) => o.label.toLowerCase().includes(query));
    clientList.innerHTML = matches.length
      ? matches.map((o) => `<li data-value="${esc(o.value)}" class="${o.value === f.client.value ? "selected" : ""}">${esc(o.label)}</li>`).join("")
      : `<li class="none">No matches</li>`;
  };
  clientSearch.addEventListener("focus", () => {
    clientSearch.value = "";
    renderClientList();
    clientList.hidden = false;
  });
  clientSearch.addEventListener("input", renderClientList);
  clientList.addEventListener("mousedown", (e) => {
    const li = e.target.closest("li[data-value]");
    if (!li) return;
    e.preventDefault();
    setClient(li.dataset.value);
    clientList.hidden = true;
    clientSearch.blur();
  });
  clientSearch.addEventListener("blur", () => {
    clientList.hidden = true;
    setClient(f.client.value); // put back the selected name
  });

  /* ---------- rooms tag input ---------- */
  const roomsBox = $("#rooms");
  const roomInput = $("#room-input");
  const renderRooms = () => {
    roomsBox.querySelectorAll(".tag").forEach((el) => el.remove());
    rooms.forEach((room) => {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.innerHTML = `<span></span><button type="button" aria-label="Remove">×</button>`;
      tag.firstChild.textContent = room;
      tag.querySelector("button").addEventListener("click", () => {
        rooms = rooms.filter((r) => r !== room);
        renderRooms();
      });
      roomsBox.insertBefore(tag, roomInput);
    });
  };
  const addRoom = () => {
    const room = roomInput.value.trim();
    if (room && !rooms.includes(room)) rooms.push(room);
    roomInput.value = "";
    renderRooms();
  };
  roomInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addRoom();
    }
  });
  roomInput.addEventListener("blur", addRoom);

  /* ---------- milestones ---------- */
  const milestonesBox = $("#milestones");
  const addMilestoneRow = (m = {}) => {
    const row = $("#milestone-template").content.firstElementChild.cloneNode(true);
    if (m._id) row.dataset.id = m._id;
    row.querySelector('[data-field="title"]').value = m.title || "";
    row.querySelector('[data-field="dueDate"]').value = toDateInput(m.dueDate);
    row.querySelector('[data-field="completed"]').checked = Boolean(m.completed);
    row.querySelector("[data-remove]").addEventListener("click", () => row.remove());
    milestonesBox.appendChild(row);
  };
  $("#add-milestone").addEventListener("click", () => addMilestoneRow());

  /* ---------- price per sq ft hint ---------- */
  const updatePerSqft = () => {
    const budget = Number(f.budget.value);
    const area = Number(f.areaSqft.value);
    $("#per-sqft").hidden = !(budget && area);
    if (budget && area) $("#per-sqft").textContent = `≈ ${formatMoney(budget / area)} per sq ft`;
  };
  f.budget.addEventListener("input", updatePerSqft);
  f.areaSqft.addEventListener("input", updatePerSqft);

  /* ---------- load dropdowns (+ project when editing) ---------- */
  if (id) {
    $$("[data-heading]").forEach((el) => (el.textContent = "Edit project"));
    document.title = "Edit project - Interior Studio";
    form.hidden = true;
    $("#loading").hidden = false;
  }

  try {
    const [clients, team, project] = await Promise.all([
      api.get("/clients", { sort: "name" }),
      api.get("/users/team"),
      id ? api.get(`/projects/${id}`) : null,
    ]);
    clientOptions = clients.data.map((c) => ({ value: c._id, label: c.name }));
    f.designer.innerHTML = optionsHtml(team.data.map((u) => ({ value: u._id, label: u.name })), "", "Me");

    if (project) {
      const p = project.data;
      f.title.value = p.title;
      setClient(p.client?._id);
      f.designer.value = p.designer?._id || "";
      f.propertyType.value = p.propertyType;
      f.style.value = p.style;
      f.location.value = p.location || "";
      f.areaSqft.value = p.areaSqft ?? "";
      f.budget.value = p.budget ?? "";
      f.status.value = p.status;
      f.startDate.value = toDateInput(p.startDate);
      f.endDate.value = toDateInput(p.endDate);
      f.priority.value = p.priority;
      f.description.value = p.description || "";
      rooms = [...(p.rooms || [])];
      renderRooms();
      p.milestones.forEach(addMilestoneRow);
      updatePerSqft();
      $("#loading").hidden = true;
      form.hidden = false;
    } else {
      setClient(param("client"));
    }
  } catch (error) {
    return pageError(error.message);
  }

  /* ---------- save ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    addRoom(); // a room still typed in the box
    showFormError(errorBox, "");
    const milestones = $$(".milestone-row", milestonesBox)
      .map((row) => ({
        ...(row.dataset.id && { _id: row.dataset.id }),
        title: row.querySelector('[data-field="title"]').value.trim(),
        dueDate: row.querySelector('[data-field="dueDate"]').value || undefined,
        completed: row.querySelector('[data-field="completed"]').checked,
      }))
      .filter((m) => m.title);

    const payload = {
      title: f.title.value,
      client: f.client.value,
      designer: f.designer.value || undefined,
      propertyType: f.propertyType.value,
      style: f.style.value,
      priority: f.priority.value,
      rooms,
      location: f.location.value,
      areaSqft: f.areaSqft.value === "" ? undefined : Number(f.areaSqft.value),
      budget: f.budget.value === "" ? 0 : Number(f.budget.value),
      status: f.status.value,
      startDate: f.startDate.value || null,
      endDate: f.endDate.value || null,
      description: f.description.value,
      milestones,
    };
    try {
      const res = id ? await api.put(`/projects/${id}`, payload) : await api.post("/projects", payload);
      flash(id ? "Project updated" : "Project created");
      location.href = `project.html?id=${res.data._id}`;
    } catch (error) {
      showFormError(errorBox, error.message);
    }
  });
})();
