(async () => {
  await initPage({ roles: STAFF, active: "quotations" });
  const id = param("id");
  let quote;

  function render() {
    document.title = `${quote.quoteNumber} - Interior Studio`;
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
    $("#quote-terms").textContent = quote.terms || "";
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
  $("#convert-amount").value = quote.total;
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

  $("#convert-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const result = $("#convert-result");
    const errorBox = $("#convert-error");
    result.hidden = true;
    errorBox.hidden = true;
    try {
      const res = await api.get("/external/currency", { amount: $("#convert-amount").value, from: "INR", to: $("#convert-to").value });
      result.innerHTML = `${formatMoney(res.amount)} = <b>${esc(res.converted.toLocaleString("en-IN"))} ${esc(res.to)}</b> <span class="small muted">(rate ${esc(res.rate)}, ${esc(res.date)})</span>`;
      result.hidden = false;
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
    }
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
