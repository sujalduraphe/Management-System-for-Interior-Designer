(async () => {
  await initPage({ roles: ["client"], active: "portal-quotations" });
  const id = param("id");
  let quote;

  async function load() {
    const res = await api.get(`/portal/quotations/${id}`);
    quote = res.data;
    document.title = `${quote.quoteNumber} - Interior Studio`;
    $("#crumb-number").textContent = quote.quoteNumber;
    $("#quote-title").textContent = `${quote.quoteNumber} - ${quote.title}`;
    $("#quote-subtitle").textContent = quote.project?.title || "";
    $("#quote-badge").innerHTML = badge(quote.status);
    $("#items").innerHTML = itemsTableHtml(quote);
    $("#quote-terms").textContent = quote.terms || "";
    $("#decision-card").hidden = quote.status !== "sent";
    const comment = quote.clientResponse?.comment;
    $("#your-comment").hidden = !comment;
    $("#your-comment").textContent = comment ? `Your comment: ${comment}` : "";
  }

  try {
    await load();
  } catch (error) {
    return pageError(error.message);
  }
  $("#loading").hidden = true;
  $("#page-body").hidden = false;

  $("#pdf-btn").addEventListener("click", () => downloadFile(`/portal/quotations/${id}/pdf`, `${quote.quoteNumber}.pdf`));

  $("#decision-card").addEventListener("click", async (e) => {
    const button = e.target.closest("[data-decision]");
    if (!button) return;
    try {
      const res = await api.put(`/portal/quotations/${id}/respond`, { decision: button.dataset.decision, comment: $("#comment").value });
      toast(res.message);
    } catch (error) {
      toast(error.message, "error");
    }
    load().catch((error) => toast(error.message, "error"));
  });
})();
