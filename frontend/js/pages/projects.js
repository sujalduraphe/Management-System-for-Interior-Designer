const results = $("#results");

async function loadProjects(search = "") {
  try {
    const res = await api.get("/projects", { search });
    if (!res.data.length) {
      results.innerHTML = emptyHtml("No projects found.");
      return;
    }
    const table = $("#table-template").content.cloneNode(true);
    table.querySelector("tbody").innerHTML = res.data
      .map(
        (p) => `<tr>
          <td>
            <a href="project.html?id=${esc(p._id)}" class="title-link">${esc(p.title)}</a>
            <p class="small muted">${esc(p.location)}</p>
          </td>
          <td>${esc(p.client?.name)}</td>
          <td>${esc(labelize(p.propertyType))}</td>
          <td>${badge(p.status)}</td>
          <td>${badge(p.priority)}</td>
          <td>${formatMoney(p.budget)}</td>
          <td>${formatDate(p.endDate)}</td>
        </tr>`
      )
      .join("");
    results.replaceChildren(table);
  } catch (error) {
    results.innerHTML = `<p class="alert-error">${esc(error.message)}</p>`;
  }
}

(async () => {
  await initPage({ roles: STAFF, active: "projects" });
  loadProjects();
  $("#search").addEventListener("input", debounce((e) => loadProjects(e.target.value)));
})();
