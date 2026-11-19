(async () => {
  await initPage({ roles: STAFF, active: "clients" });
  const id = param("id");

  let res;
  try {
    res = await api.get(`/clients/${id}`);
  } catch (error) {
    return pageError(error.message);
  }
  const { data: client, projects, portalUsers } = res;
  const address = client.address || {};

  document.title = `${client.name} - Interior Studio`;
  $("#crumb-name").textContent = client.name;
  $("#client-name").textContent = client.name;
  $("#client-since").textContent = `Client since ${formatDate(client.createdAt)}`;
  $("#new-project-link").href = `project-form.html?client=${encodeURIComponent(id)}`;
  $("#edit-link").href = `client-form.html?id=${encodeURIComponent(id)}`;

  $("#client-phone").textContent = client.phone;
  $("#client-email").textContent = client.email || "-";
  $("#client-address").textContent = [address.street, address.city, address.state, address.pincode].filter(Boolean).join(", ") || "-";
  if (client.notes) {
    $("#client-notes").textContent = client.notes;
    $("#client-notes").hidden = false;
  }

  $("#projects-heading").textContent = `Projects (${projects.length})`;
  $("#no-projects").hidden = projects.length > 0;
  $("#projects").innerHTML = projects
    .map(
      (p) => `<tr>
        <td><a href="project.html?id=${esc(p._id)}" class="link">${esc(p.title)}</a></td>
        <td>${badge(p.status)}</td>
        <td>${formatMoney(p.budget)}</td>
      </tr>`
    )
    .join("");

  $("#portal-users").innerHTML = portalUsers.map((u) => `<p>${esc(u.name)} (${esc(u.email)})</p>`).join("");
  $("#no-portal").hidden = portalUsers.length > 0;
  $("#portal-link").href = `users.html?newClient=${encodeURIComponent(id)}`;

  $("#delete-btn").addEventListener("click", async () => {
    if (!(await confirmDialog())) return;
    try {
      await api.del(`/clients/${id}`);
      flash("Client deleted");
      location.href = "clients.html";
    } catch (error) {
      toast(error.message, "error");
    }
  });

  $("#loading").hidden = true;
  $("#page-body").hidden = false;
})();
