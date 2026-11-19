(async () => {
  await initPage({ roles: ["client"], active: "portal-quotations" });
  const results = $("#results");

  let res;
  try {
    res = await api.get("/portal/quotations");
  } catch (error) {
    results.innerHTML = `<p class="alert-error">${esc(error.message)}</p>`;
    return;
  }
  if (!res.data.length) {
    results.innerHTML = emptyHtml("No quotations yet.");
    return;
  }

  const table = $("#table-template").content.cloneNode(true);
  table.querySelector("tbody").innerHTML = res.data
    .map(
      (q) => `<tr>
        <td><a href="portal-quotation.html?id=${esc(q._id)}" class="link">${esc(q.quoteNumber)}</a></td>
        <td>${esc(q.title)}</td>
        <td>${esc(q.project?.title)}</td>
        <td class="text-right">${formatMoney(q.total)}</td>
        <td>${badge(q.status)}</td>
      </tr>`
    )
    .join("");
  results.replaceChildren(table);
})();
