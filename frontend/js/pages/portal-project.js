(async () => {
  await initPage({ roles: ["client"], active: "portal" });
  const id = param("id");
  let project;
  let rating = 5;

  function render(res) {
    project = res.data;
    const { tasks, quotations } = res;
    const designer = project.designer;

    document.title = `${project.title} - Interior Studio`;
    $("#crumb-title").textContent = project.title;
    $("#project-title").textContent = project.title;
    $("#project-subtitle").textContent = `${labelize(project.propertyType)}, ${labelize(project.style)}, ${project.location || ""}`;
    $("#project-badge").innerHTML = badge(project.status);

    $("#task-progress").textContent = `Tasks completed: ${tasks.done} of ${tasks.todo + tasks.in_progress + tasks.done}`;
    $("#project-info").textContent =
      `${formatDate(project.startDate)} - ${formatDate(project.endDate)}` +
      (designer ? `, Designer: ${designer.name} (${designer.phone || designer.email})` : "");

    $("#milestones").innerHTML = project.milestones.length
      ? project.milestones
          .map(
            (m) => `<li class="list-item">
              <label class="check"><input type="checkbox" disabled ${m.completed ? "checked" : ""} /> ${esc(m.title)}</label>
              <span class="small muted">${formatDate(m.dueDate)}</span>
            </li>`
          )
          .join("")
      : `<li class="muted">No milestones yet.</li>`;

    $("#gallery-card").hidden = project.gallery.length === 0;
    $("#gallery").innerHTML = project.gallery
      .map(
        (img) => `<a href="${esc(fileUrl("gallery", img.filename))}" target="_blank" rel="noreferrer">
          <img class="thumb" src="${esc(fileUrl("gallery", img.filename))}" alt="${esc(img.caption || "")}" loading="lazy" />
        </a>`
      )
      .join("");

    $("#quotations").innerHTML = quotations.length
      ? quotations
          .map(
            (q) => `<p><a href="portal-quotation.html?id=${esc(q._id)}" class="link">${esc(q.quoteNumber)}</a>
              ${esc(q.title)}, ${formatMoney(q.total)} ${badge(q.status)}</p>`
          )
          .join("")
      : `<p class="muted">None yet.</p>`;

    $("#documents-card").hidden = project.documents.length === 0;
    $("#documents").innerHTML = project.documents
      .map((doc) => `<button type="button" class="link block" data-doc="${esc(doc._id)}">${esc(doc.originalName)}</button>`)
      .join("");

    // feedback only after the project is completed
    const done = project.status === "completed";
    const given = Boolean(project.feedback?.rating);
    $("#feedback-card").hidden = !done;
    $("#feedback-given").hidden = !given;
    $("#feedback-form").hidden = given;
    if (given) {
      $("#feedback-stars").innerHTML = starsHtml(project.feedback.rating);
      $("#feedback-comment").textContent = project.feedback.comment || "";
    }
  }

  const load = async () => render(await api.get(`/portal/projects/${id}`));
  try {
    await load();
  } catch (error) {
    return pageError(error.message);
  }
  $("#loading").hidden = true;
  $("#page-body").hidden = false;

  $("#documents").addEventListener("click", (e) => {
    const button = e.target.closest("[data-doc]");
    if (!button) return;
    const doc = project.documents.find((d) => d._id === button.dataset.doc);
    downloadFile(`/portal/projects/${id}/documents/${doc._id}/download`, doc.originalName);
  });

  /* star rating input */
  const paintStars = () => $$("#rating button").forEach((b) => b.classList.toggle("on", Number(b.dataset.star) <= rating));
  $("#rating").addEventListener("click", (e) => {
    const star = e.target.closest("[data-star]");
    if (!star) return;
    rating = Number(star.dataset.star);
    paintStars();
  });
  paintStars();

  $("#feedback-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/portal/projects/${id}/feedback`, { rating, comment: e.target.elements.comment.value });
      toast(res.message);
      await load();
    } catch (error) {
      toast(error.message, "error");
    }
  });
})();
