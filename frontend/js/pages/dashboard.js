(async () => {
  await initPage({ roles: STAFF, active: "dashboard" });

  let data;
  try {
    data = await api.get("/dashboard");
  } catch (error) {
    return pageError(error.message);
  }

  const { counts } = data;
  $("#stat-active").textContent = counts.activeProjects;
  $("#stat-projects").textContent = `${counts.projects} total`;
  $("#stat-clients").textContent = counts.clients;
  $("#stat-tasks").textContent = counts.openTasks;
  $("#stat-overdue").textContent = `${counts.overdueTasks} overdue`;

  $("#due-tasks").innerHTML = data.dueTasks.length
    ? data.dueTasks
        .map((t) => {
          const overdue = new Date(t.dueDate) < new Date();
          return `<li class="list-item">
            <a href="project.html?id=${esc(t.project?._id)}&tab=tasks" class="min-w-0 title-link">
              <p class="truncate">${esc(t.title)}</p>
              <p class="truncate small muted">${esc(t.project?.title)}</p>
            </a>
            <span class="small nowrap ${overdue ? "bold text-red" : "muted"}">${formatDate(t.dueDate)}</span>
          </li>`;
        })
        .join("")
    : `<li class="muted">Nothing due.</li>`;

  $("#activity").innerHTML = data.recentActivity.length
    ? data.recentActivity
        .map((log) => `<li><p>${esc(log.message)}</p><p class="small muted">${formatDateTime(log.createdAt)}</p></li>`)
        .join("")
    : `<li class="muted">No activity yet.</li>`;
})();
