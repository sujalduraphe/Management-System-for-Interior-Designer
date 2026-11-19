(async () => {
  await initPage({ roles: ["client"], active: "portal" });

  let data;
  try {
    data = await api.get("/portal/overview");
  } catch (error) {
    return pageError(error.message);
  }

  $("#welcome").textContent = `Welcome, ${data.client?.name || ""}`;
  $("#pending-alert").hidden = !(data.pendingQuotations > 0);
  $("#pending-count").textContent = data.pendingQuotations;

  $("#projects").innerHTML = data.projects.length
    ? data.projects
        .map(
          (p) => `<a href="portal-project.html?id=${esc(p._id)}" class="project-card stack">
            <div class="row-between">
              <p class="project-card-title">${esc(p.title)}</p>
              ${badge(p.status)}
            </div>
            <p class="small muted">${esc(p.location || "")}, ${formatDate(p.startDate)} - ${formatDate(p.endDate)}</p>
          </a>`
        )
        .join("")
    : `<p class="muted">No projects yet.</p>`;

  $("#loading").hidden = true;
  $("#page-body").hidden = false;
})();
