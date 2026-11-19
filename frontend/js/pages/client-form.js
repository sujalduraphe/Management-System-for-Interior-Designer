(async () => {
  await initPage({ roles: STAFF, active: "clients" });
  const id = param("id");
  const form = $("#client-form");
  const f = form.elements;
  const errorBox = $("#form-error");
  const hint = $("#pincode-hint");

  $("#cancel-btn").addEventListener("click", () => history.back());

  if (id) {
    $$("[data-heading]").forEach((el) => (el.textContent = "Edit client"));
    document.title = "Edit client - Interior Studio";
    form.hidden = true;
    $("#loading").hidden = false;
    try {
      const { data: c } = await api.get(`/clients/${id}`);
      const address = c.address || {};
      f.name.value = c.name;
      f.phone.value = c.phone;
      f.email.value = c.email || "";
      f.street.value = address.street || "";
      f.pincode.value = address.pincode || "";
      f.city.value = address.city || "";
      f.state.value = address.state || "";
      f.notes.value = c.notes || "";
    } catch (error) {
      return pageError(error.message);
    }
    $("#loading").hidden = true;
    form.hidden = false;
  }

  // India Post pincode lookup (through our backend) fills city + state
  f.pincode.addEventListener("input", async () => {
    const pincode = f.pincode.value;
    hint.hidden = true;
    if (!/^\d{6}$/.test(pincode)) return;
    hint.hidden = false;
    hint.textContent = "Looking up pincode...";
    try {
      const res = await api.get(`/external/pincode/${pincode}`);
      if (f.pincode.value !== pincode) return; // user kept typing
      f.city.value = res.city;
      f.state.value = res.state;
      hint.textContent = `Found: ${res.areas.slice(0, 3).join(", ")}`;
    } catch {
      hint.textContent = "Pincode not found - please fill city and state manually";
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    showFormError(errorBox, "");
    const payload = {
      name: f.name.value,
      phone: f.phone.value,
      email: f.email.value,
      address: { street: f.street.value, pincode: f.pincode.value, city: f.city.value, state: f.state.value },
      notes: f.notes.value,
    };
    try {
      const res = id ? await api.put(`/clients/${id}`, payload) : await api.post("/clients", payload);
      flash(id ? "Client updated" : "Client added");
      location.href = `client.html?id=${res.data._id}`;
    } catch (error) {
      showFormError(errorBox, error.message);
    }
  });
})();
