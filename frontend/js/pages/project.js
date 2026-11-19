(async () => {
  await initPage({ roles: STAFF, active: "projects" });
  const id = param("id");
  const base = `/projects/${id}`;
  const TABS = ["overview", "tasks", "gallery", "billing"];
  let project;
  let summary;
  let tasks = [];

  /* ---------------- load + header ---------------- */
  async function loadProject() {
    const res = await api.get(base);
    project = res.data;
    summary = res.summary;
    renderHeader();
    renderOverview();
    renderGallery();
  }

  function renderHeader() {
    document.title = `${project.title} - Interior Studio`;
    $("#crumb-title").textContent = project.title;
    $("#project-title").textContent = project.title;
    $("#project-badges").innerHTML = `${badge(project.status)} ${badge(project.priority)}`;
    $("#meta-client").textContent = project.client?.name || "";
    $("#meta-location").textContent = project.location || "No location";
    $("#meta-dates").textContent = `${formatDate(project.startDate)} - ${formatDate(project.endDate)}`;
    $("#meta-type").textContent = `${labelize(project.propertyType)}, ${labelize(project.style)}`;
    $("#edit-link").href = `project-form.html?id=${encodeURIComponent(id)}`;
    $("#new-quote-link").href = `quotation-form.html?project=${encodeURIComponent(id)}`;
  }

  /* ---------------- tabs ---------------- */
  const tabUrl = (tab) => `project.html?id=${encodeURIComponent(id)}${tab === "overview" ? "" : `&tab=${tab}`}`;
  $$(".tab").forEach((link) => {
    link.href = tabUrl(link.dataset.tab);
    link.addEventListener("click", (e) => {
      e.preventDefault();
      history.pushState(null, "", tabUrl(link.dataset.tab));
      showTab(link.dataset.tab);
    });
  });
  window.addEventListener("popstate", () => showTab(param("tab")));

  function showTab(tab) {
    if (!TABS.includes(tab)) tab = "overview";
    $$(".tab").forEach((link) => link.classList.toggle("active", link.dataset.tab === tab));
    $$("[data-panel]").forEach((panel) => (panel.hidden = panel.dataset.panel !== tab));
    if (tab === "tasks") loadTasks();
    if (tab === "billing") loadQuotations();
  }

  /* ---------------- overview ---------------- */
  function renderOverview() {
    const t = summary.tasks;
    $("#ov-budget").textContent = formatMoney(project.budget);
    $("#ov-tasks").textContent = `${t.done} of ${t.todo + t.in_progress + t.done}`;

    $("#no-milestones").hidden = project.milestones.length > 0;
    $("#milestones").innerHTML = project.milestones
      .map(
        (m) => `<li class="list-item">
          <label class="check"><input type="checkbox" data-milestone="${esc(m._id)}" ${m.completed ? "checked" : ""} /> ${esc(m.title)}</label>
          <span class="small muted">${formatDate(m.dueDate)}</span>
        </li>`
      )
      .join("");

    $("#d-property").textContent = labelize(project.propertyType);
    $("#d-style").textContent = labelize(project.style);
    $("#d-area").textContent = project.areaSqft ? `${project.areaSqft} sq ft` : "-";
    $("#d-designer").textContent = project.designer?.name || "-";
    $("#d-start").textContent = formatDate(project.startDate);
    $("#d-end").textContent = formatDate(project.endDate);
    $("#d-rooms").textContent = project.rooms.join(", ") || "-";
    $("#d-description").textContent = project.description || "";
    $("#d-description").hidden = !project.description;

    const feedback = project.feedback;
    $("#feedback-card").hidden = !feedback?.rating;
    if (feedback?.rating) {
      $("#feedback-stars").innerHTML = starsHtml(feedback.rating);
      $("#feedback-comment").textContent = feedback.comment || "";
    }
  }

  $("#milestones").addEventListener("change", async (e) => {
    const box = e.target.closest("[data-milestone]");
    if (!box) return;
    const milestones = project.milestones.map((m) => (m._id === box.dataset.milestone ? { ...m, completed: box.checked } : m));
    try {
      await api.put(base, { milestones });
      toast("Milestone updated");
      await loadProject();
    } catch (error) {
      toast(error.message, "error");
      box.checked = !box.checked;
    }
  });

  /* ---------------- tasks ---------------- */
  async function loadTasks() {
    const box = $("#tasks");
    try {
      const res = await api.get("/tasks", { project: id, sort: "dueDate" });
      tasks = res.data;
    } catch (error) {
      box.innerHTML = `<p class="alert-error">${esc(error.message)}</p>`;
      return;
    }
    if (!tasks.length) {
      box.innerHTML = emptyHtml("No tasks yet.");
      return;
    }
    box.innerHTML = `<div class="card flush"><table class="table">
      <thead><tr><th>Task</th><th>Assigned to</th><th>Priority</th><th>Due</th><th>Status</th><th></th></tr></thead>
      <tbody>${tasks
        .map(
          (t) => `<tr>
            <td>${esc(t.title)}</td>
            <td>${esc(t.assignedTo?.name || "-")}</td>
            <td>${badge(t.priority)}</td>
            <td class="${isOverdue(t) ? "text-red" : ""}">${formatDate(t.dueDate)}</td>
            <td><select class="input" data-status="${esc(t._id)}">${optionsHtml(TASK_STATUSES, t.status)}</select></td>
            <td class="actions-cell">
              <button type="button" class="btn btn-secondary btn-sm" data-edit="${esc(t._id)}">Edit</button>
              <button type="button" class="btn btn-danger btn-sm" data-delete="${esc(t._id)}">Delete</button>
            </td>
          </tr>`
        )
        .join("")}</tbody></table></div>`;
  }

  const refreshTasks = async () => {
    await loadTasks();
    await loadProject(); // updates the "tasks done" count
  };

  $("#add-task-btn").addEventListener("click", () => openTaskForm({ projectId: id, onSaved: refreshTasks }));

  $("#tasks").addEventListener("change", async (e) => {
    const select = e.target.closest("[data-status]");
    if (!select) return;
    try {
      await api.put(`/tasks/${select.dataset.status}`, { status: select.value });
      refreshTasks();
    } catch (error) {
      toast(error.message, "error");
    }
  });

  $("#tasks").addEventListener("click", async (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-delete]");
    if (edit) {
      openTaskForm({ task: tasks.find((t) => t._id === edit.dataset.edit), projectId: id, onSaved: refreshTasks });
    }
    if (del && (await confirmDialog())) {
      try {
        await api.del(`/tasks/${del.dataset.delete}`);
        toast("Task deleted");
        refreshTasks();
      } catch (error) {
        toast(error.message, "error");
      }
    }
  });

  /* ---------------- gallery & documents ---------------- */
  function renderGallery() {
    $("#gallery").innerHTML = project.gallery.length
      ? `<div class="grid-4">${project.gallery
          .map(
            (img) => `<div class="card gallery-card">
              <a href="${esc(fileUrl("gallery", img.filename))}" target="_blank" rel="noreferrer">
                <img src="${esc(fileUrl("gallery", img.filename))}" alt="${esc(img.caption || img.originalName)}" loading="lazy" />
              </a>
              <p class="small mt-1">${esc(img.caption || img.originalName)}</p>
              <div class="row-between mt-1">
                <span class="small muted">${esc(labelize(img.tag))}</span>
                <button type="button" class="btn btn-danger btn-sm" data-delete-image="${esc(img._id)}">Delete</button>
              </div>
            </div>`
          )
          .join("")}</div>`
      : emptyHtml("No photos yet.");

    $("#documents").innerHTML = project.documents.length
      ? `<div class="card flush"><table class="table"><tbody>${project.documents
          .map(
            (doc) => `<tr>
              <td>${esc(doc.originalName)}</td>
              <td>${Math.round(doc.size / 1024)} KB</td>
              <td>${formatDate(doc.uploadedAt)}</td>
              <td class="actions-cell">
                <button type="button" class="btn btn-secondary btn-sm" data-download="${esc(doc._id)}">Download</button>
                <button type="button" class="btn btn-danger btn-sm" data-delete-doc="${esc(doc._id)}">Delete</button>
              </td>
            </tr>`
          )
          .join("")}</tbody></table></div>`
      : emptyHtml("No documents yet.");
  }

  const imageDrop = $("#image-drop");
  setupFileDrop(imageDrop, async (files) => {
    const data = new FormData();
    files.forEach((file) => data.append("images", file));
    data.append("tag", $("#gallery-tag").value);
    data.append("caption", $("#gallery-caption").value);
    const label = imageDrop.querySelector("strong");
    label.textContent = "Uploading...";
    try {
      await api.post(`${base}/gallery`, data);
      toast(`${files.length} image(s) uploaded`);
      $("#gallery-caption").value = "";
      await loadProject();
    } catch (error) {
      toast(error.message, "error");
    } finally {
      label.textContent = "Drop images here or click (up to 10)";
    }
  });

  setupFileDrop($("#doc-drop"), async ([file]) => {
    const data = new FormData();
    data.append("document", file);
    try {
      await api.post(`${base}/documents`, data);
      toast("Document uploaded");
      await loadProject();
    } catch (error) {
      toast(error.message, "error");
    }
  });

  $("#gallery").addEventListener("click", async (e) => {
    const button = e.target.closest("[data-delete-image]");
    if (!button || !(await confirmDialog())) return;
    try {
      await api.del(`${base}/gallery/${button.dataset.deleteImage}`);
      toast("Image deleted");
      await loadProject();
    } catch (error) {
      toast(error.message, "error");
    }
  });

  $("#documents").addEventListener("click", async (e) => {
    const download = e.target.closest("[data-download]");
    const del = e.target.closest("[data-delete-doc]");
    if (download) {
      const doc = project.documents.find((d) => d._id === download.dataset.download);
      downloadFile(`${base}/documents/${doc._id}/download`, doc.originalName);
    }
    if (del && (await confirmDialog())) {
      try {
        await api.del(`${base}/documents/${del.dataset.deleteDoc}`);
        toast("Document deleted");
        await loadProject();
      } catch (error) {
        toast(error.message, "error");
      }
    }
  });

  /* ---------------- quotations ---------------- */
  async function loadQuotations() {
    const box = $("#quotations");
    try {
      const res = await api.get("/quotations", { project: id });
      box.innerHTML = res.data.length
        ? `<table class="table"><tbody>${res.data
            .map(
              (q) => `<tr>
                <td><a href="quotation.html?id=${esc(q._id)}" class="link">${esc(q.quoteNumber)}</a></td>
                <td>${esc(q.title)}</td>
                <td>${formatDate(q.issueDate)}</td>
                <td class="text-right">${formatMoney(q.total)}</td>
                <td>${badge(q.status)}</td>
              </tr>`
            )
            .join("")}</tbody></table>`
        : emptyHtml("No quotations yet.");
    } catch (error) {
      box.innerHTML = `<p class="alert-error">${esc(error.message)}</p>`;
    }
  }

  /* ---------------- delete project ---------------- */
  $("#delete-btn").addEventListener("click", async () => {
    if (!(await confirmDialog("Delete this project with its tasks and quotations?"))) return;
    try {
      await api.del(base);
      flash("Project deleted");
      location.href = "projects.html";
    } catch (error) {
      toast(error.message, "error");
    }
  });

  /* ---------------- start ---------------- */
  try {
    await loadProject();
  } catch (error) {
    return pageError(error.message);
  }
  $("#loading").hidden = true;
  $("#page-body").hidden = false;
  showTab(param("tab"));
})();
