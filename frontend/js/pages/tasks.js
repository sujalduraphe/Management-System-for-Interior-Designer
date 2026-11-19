const results = $("#results");
let tasks = [];
let search = "";

async function loadTasks() {
  try {
    const res = await api.get("/tasks", { search, sort: "dueDate" });
    tasks = res.data;
  } catch (error) {
    results.innerHTML = `<p class="alert-error">${esc(error.message)}</p>`;
    return;
  }
  if (!tasks.length) {
    results.innerHTML = emptyHtml("No tasks found.");
    return;
  }
  const table = $("#table-template").content.cloneNode(true);
  table.querySelector("tbody").innerHTML = tasks
    .map(
      (t) => `<tr>
        <td><input type="checkbox" data-done="${esc(t._id)}" ${t.status === "done" ? "checked" : ""} aria-label="Done" /></td>
        <td>${esc(t.title)}</td>
        <td><a href="project.html?id=${esc(t.project?._id)}&tab=tasks" class="link">${esc(t.project?.title)}</a></td>
        <td>${esc(t.assignedTo?.name || "-")}</td>
        <td>${badge(t.priority)}</td>
        <td>${badge(t.status)}</td>
        <td class="${isOverdue(t) ? "text-red" : ""}">${formatDate(t.dueDate)}</td>
        <td><button type="button" class="btn btn-secondary btn-sm" data-edit="${esc(t._id)}">Edit</button></td>
      </tr>`
    )
    .join("");
  results.replaceChildren(table);
}

(async () => {
  await initPage({ roles: STAFF, active: "tasks" });
  loadTasks();

  $("#search").addEventListener(
    "input",
    debounce((e) => {
      search = e.target.value;
      loadTasks();
    })
  );

  $("#add-task-btn").addEventListener("click", () => openTaskForm({ onSaved: loadTasks }));

  results.addEventListener("click", (e) => {
    const edit = e.target.closest("[data-edit]");
    if (edit) openTaskForm({ task: tasks.find((t) => t._id === edit.dataset.edit), onSaved: loadTasks });
  });

  results.addEventListener("change", async (e) => {
    const box = e.target.closest("[data-done]");
    if (!box) return;
    try {
      await api.put(`/tasks/${box.dataset.done}`, { status: box.checked ? "done" : "todo" });
      loadTasks();
    } catch (error) {
      toast(error.message, "error");
      box.checked = !box.checked;
    }
  });
})();
