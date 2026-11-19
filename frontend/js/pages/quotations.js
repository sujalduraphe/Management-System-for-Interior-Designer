const results = $("#results");

async function loadQuotations(search = "") {
  try {
    const res = await api.get("/quotations", { search });
    if (!res.data.length) {
      results.innerHTML = emptyHtml("No quotations found.");
      return;
    }
    const table = $("#table-template").content.cloneNode(true);
    table.querySelector("tbody").innerHTML = res.data
      .map(
        (q) => `<tr>
          <td class="nowrap">${esc(q.quoteNumber)}</td>
          <td><a href="quotation.html?id=${esc(q._id)}" class="link">${esc(q.title)}</a></td>
          <td>${esc(q.client?.name)}</td>
          <td>${formatDate(q.issueDate)}</td>
          <td class="text-right">${formatMoney(q.total)}</td>
          <td>${badge(q.status)}</td>
        </tr>`
      )
      .join("");
    results.replaceChildren(table);
  } catch (error) {
    results.innerHTML = `<p class="alert-error">${esc(error.message)}</p>`;
  }
}

(async () => {
  await initPage({ roles: STAFF, active: "quotations" });
  loadQuotations();
  $("#search").addEventListener("input", debounce((e) => loadQuotations(e.target.value)));
})();
