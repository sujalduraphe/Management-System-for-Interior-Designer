(async () => {
  await initPage({ roles: STAFF, active: "quotations" });
  const id = param("id");
  let quote;

  function render() {
    document.title = `${quote.quoteNumber} - Interior Desk`;
    $("#crumb-number").textContent = quote.quoteNumber;
    $("#quote-title").textContent = `${quote.quoteNumber} - ${quote.title}`;
    $("#quote-subtitle").textContent = `${quote.client?.name || ""}, ${quote.project?.title || ""}`;
    $("#quote-badge").innerHTML = badge(quote.status);
    $("#edit-link").href = `quotation-form.html?id=${encodeURIComponent(id)}`;
    $("#quote-date").textContent = formatDate(quote.issueDate);
    $("#status-select").value = quote.status;

    const response = quote.clientResponse;
    $("#response-card").hidden = !response?.respondedAt;
    if (response?.respondedAt) {
      $("#response-card").innerHTML = `<b>Client response</b> (${formatDateTime(response.respondedAt)}): ${esc(response.comment || "No comment")}`;
    }

    $("#items").innerHTML = itemsTableHtml(quote);
    $("#quote-notes").hidden = !quote.notes;
    $("#quote-notes").innerHTML = `<b>Notes:</b> ${esc(quote.notes)}`;
  }

  async function load() {
    const res = await api.get(`/quotations/${id}`);
    quote = res.data;
    render();
  }

  try {
    await load();
  } catch (error) {
    return pageError(error.message);
  }
  $("#loading").hidden = true;
  $("#page-body").hidden = false;

  $("#pdf-btn").addEventListener("click", () => downloadFile(`/quotations/${id}/pdf`, `${quote.quoteNumber}.pdf`));

  $("#duplicate-btn").addEventListener("click", async () => {
    try {
      const res = await api.post(`/quotations/${id}/duplicate`);
      flash(res.message);
      location.href = `quotation.html?id=${res.data._id}`;
    } catch (error) {
      toast(error.message, "error");
    }
  });

  $("#status-select").addEventListener("change", async (e) => {
    try {
      const res = await api.put(`/quotations/${id}`, { status: e.target.value });
      toast(res.message || "Status updated");
    } catch (error) {
      toast(error.message, "error");
    }
    load().catch((error) => toast(error.message, "error"));
  });

  $("#delete-btn").addEventListener("click", async () => {
    if (!(await confirmDialog())) return;
    try {
      const res = await api.del(`/quotations/${id}`);
      flash(res.message);
      location.href = "quotations.html";
    } catch (error) {
      toast(error.message, "error");
    }
  });
})();
