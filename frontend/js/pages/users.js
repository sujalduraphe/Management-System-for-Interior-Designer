const results = $("#results");
let users = [];
let me;

async function loadUsers() {
  try {
    const res = await api.get("/users", { sort: "name" });
    users = res.data;
  } catch (error) {
    results.innerHTML = `<p class="alert-error">${esc(error.message)}</p>`;
    return;
  }
  const table = $("#table-template").content.cloneNode(true);
  table.querySelector("tbody").innerHTML = users
    .map(
      (u) => `<tr>
        <td>${esc(u.name)}</td>
        <td>${esc(u.email)}</td>
        <td>${badge(u.role)}</td>
        <td>${esc(u.role === "client" ? u.client?.name : u.designation || "-")}</td>
        <td>${formatDate(u.createdAt)}</td>
        <td class="actions-cell">
          <button type="button" class="btn btn-secondary btn-sm" data-edit="${esc(u._id)}">Edit</button>
          ${u._id !== me.id ? `<button type="button" class="btn btn-danger btn-sm" data-delete="${esc(u._id)}">Delete</button>` : ""}
        </td>
      </tr>`
    )
    .join("");
  results.replaceChildren(table);
}

function openUserForm(user = null, defaultClient = "") {
  const fragment = $("#user-form-template").content.cloneNode(true);
  const form = fragment.querySelector("form");
  const errorBox = form.querySelector("[data-error]");
  const { close } = openModal(user ? "Edit user" : "New user", fragment);
  const f = form.elements;

  f.name.value = user?.name || "";
  f.email.value = user?.email || "";
  f.phone.value = user?.phone || "";
  f.role.value = user?.role || (defaultClient ? "client" : "designer");
  f.designation.value = user?.designation || "";
  f.password.required = !user;
  form.querySelector("[data-password-label]").textContent = user ? "New password (leave blank to keep)" : "Password";

  // client logins pick a Client record, staff logins have a designation
  const toggleRoleFields = () => {
    const isClient = f.role.value === "client";
    form.querySelector("[data-client-field]").hidden = !isClient;
    form.querySelector("[data-designation-field]").hidden = isClient;
    f.client.required = isClient;
  };
  f.role.addEventListener("change", toggleRoleFields);
  toggleRoleFields();

  fillSelect(f.client, "/clients", (c) => c.name, "Select client", user?.client?._id || defaultClient).catch((error) =>
    showFormError(errorBox, error.message)
  );

  form.querySelector("[data-cancel]").addEventListener("click", close);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    showFormError(errorBox, "");
    const payload = {
      name: f.name.value,
      email: f.email.value,
      phone: f.phone.value,
      role: f.role.value,
      designation: f.designation.value,
      client: f.client.value,
      password: f.password.value || undefined,
    };
    try {
      if (user) await api.put(`/users/${user._id}`, payload);
      else await api.post("/users", payload);
      toast("User saved");
      close();
      loadUsers();
    } catch (error) {
      showFormError(errorBox, error.message);
    }
  });
}

(async () => {
  me = await initPage({ roles: STAFF, active: "users" });
  if (me.role !== "admin") {
    results.innerHTML = `<p class="alert-error">Only admins can manage users.</p>`;
    $("#new-user-btn").hidden = true;
    return;
  }

  await loadUsers();
  $("#new-user-btn").addEventListener("click", () => openUserForm());

  results.addEventListener("click", async (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-delete]");
    if (edit) openUserForm(users.find((u) => u._id === edit.dataset.edit));
    if (del && (await confirmDialog())) {
      try {
        await api.del(`/users/${del.dataset.delete}`);
        toast("User deleted");
        loadUsers();
      } catch (error) {
        toast(error.message, "error");
      }
    }
  });

  // coming from a client page: "create a portal login for this client"
  if (param("newClient")) openUserForm(null, param("newClient"));
})();
