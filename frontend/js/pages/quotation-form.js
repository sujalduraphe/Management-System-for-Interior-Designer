(async () => {
  await initPage({ roles: STAFF, active: "quotations" });
  const id = param("id");
  const form = $("#quotation-form");
  const f = form.elements;
  const errorBox = $("#form-error");
  const itemsBody = $("#items");

  $("#cancel-btn").addEventListener("click", () => history.back());

  /* ---------- line items ---------- */
  const rowValue = (row, field) => row.querySelector(`[data-field="${field}"]`).value;

  function addItemRow(item = { description: "", room: "", quantity: 1, unit: "piece", rate: 0 }) {
    const row = $("#item-template").content.firstElementChild.cloneNode(true);
    ["description", "room", "quantity", "unit", "rate"].forEach((field) => {
      row.querySelector(`[data-field="${field}"]`).value = item[field] ?? "";
    });
    itemsBody.appendChild(row);
    updateTotals();
  }

  function readItems() {
    return $$("tr", itemsBody).map((row) => ({
      description: rowValue(row, "description"),
      room: rowValue(row, "room"),
      quantity: rowValue(row, "quantity"),
      unit: rowValue(row, "unit"),
      rate: rowValue(row, "rate"),
    }));
  }

  // same maths as the backend (lineItem.schema.js)
  function updateTotals() {
    const rows = $$("tr", itemsBody);
    let subtotal = 0;
    rows.forEach((row) => {
      const amount = (Number(rowValue(row, "quantity")) || 0) * (Number(rowValue(row, "rate")) || 0);
      row.querySelector("[data-amount]").textContent = formatMoney(amount);
      subtotal += amount;
    });
    rows.forEach((row) => (row.querySelector("[data-remove]").disabled = rows.length === 1));

    const discount = (subtotal * (Number(f.discountPercent.value) || 0)) / 100;
    const tax = ((subtotal - discount) * (Number(f.taxRate.value) || 0)) / 100;
    $("#t-subtotal").textContent = formatMoney(subtotal);
    $("#t-discount").textContent = formatMoney(discount);
    $("#t-discount-row").hidden = !(discount > 0);
    $("#t-tax").textContent = formatMoney(tax);
    $("#t-total").textContent = formatMoney(subtotal - discount + tax);
  }

  itemsBody.addEventListener("input", updateTotals);
  itemsBody.addEventListener("click", (e) => {
    const remove = e.target.closest("[data-remove]");
    if (!remove) return;
    remove.closest("tr").remove();
    updateTotals();
  });
  $("#add-item").addEventListener("click", () => addItemRow());
  f.discountPercent.addEventListener("input", updateTotals);
  f.taxRate.addEventListener("change", updateTotals);

  /* ---------- load ---------- */
  if (id) {
    $$("[data-heading]").forEach((el) => (el.textContent = "Edit quotation"));
    document.title = "Edit quotation - Interior Studio";
    form.hidden = true;
    $("#loading").hidden = false;
  }

  try {
    const [, quote] = await Promise.all([
      fillSelect(f.project, "/projects", (p) => `${p.title} - ${p.client?.name || ""}`, "Select project", param("project"), { sort: "-createdAt" }),
      id ? api.get(`/quotations/${id}`) : null,
    ]);

    if (quote) {
      const q = quote.data;
      f.project.value = q.project?._id || q.project;
      f.title.value = q.title;
      f.status.value = q.status;
      f.issueDate.value = toDateInput(q.issueDate);
      f.discountPercent.value = q.discountPercent;
      f.taxRate.value = String(q.taxRate);
      f.notes.value = q.notes || "";
      f.terms.value = q.terms || "";
      q.items.forEach((item) => addItemRow(item));
      $("#loading").hidden = true;
      form.hidden = false;
    } else {
      f.issueDate.value = toDateInput(new Date());
      addItemRow();
    }
  } catch (error) {
    return pageError(error.message);
  }

  /* ---------- save ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    showFormError(errorBox, "");
    const payload = {
      project: f.project.value,
      title: f.title.value,
      status: f.status.value,
      issueDate: f.issueDate.value || undefined,
      items: readItems(),
      discountPercent: f.discountPercent.value || 0,
      taxRate: f.taxRate.value,
      notes: f.notes.value,
      terms: f.terms.value || undefined,
    };
    try {
      const res = id ? await api.put(`/quotations/${id}`, payload) : await api.post("/quotations", payload);
      flash("Quotation saved");
      location.href = `quotation.html?id=${res.data._id}`;
    } catch (error) {
      showFormError(errorBox, error.message);
    }
  });
})();
