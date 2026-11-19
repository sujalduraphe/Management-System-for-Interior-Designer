const results = $("#results");

async function loadClients(search = "") {
  try {
    const res = await api.get("/clients", { search });
    if (!res.data.length) {
      results.innerHTML = emptyHtml("No clients found.");
      return;
    }
    const table = $("#table-template").content.cloneNode(true);
    table.querySelector("tbody").innerHTML = res.data
      .map(
        (c) => `<tr>
          <td><a href="client.html?id=${esc(c._id)}" class="title-link">${esc(c.name)}</a></td>
          <td>${esc(c.phone)}</td>
          <td>${esc(c.email || "-")}</td>
          <td>${esc(c.address?.city || "-")}</td>
          <td>${formatDate(c.createdAt)}</td>
        </tr>`
      )
      .join("");
    results.replaceChildren(table);
  } catch (error) {
    results.innerHTML = `<p class="alert-error">${esc(error.message)}</p>`;
  }
}

(async () => {
  await initPage({ roles: STAFF, active: "clients" });
  loadClients();
  $("#search").addEventListener("input", debounce((e) => loadClients(e.target.value)));
})();
