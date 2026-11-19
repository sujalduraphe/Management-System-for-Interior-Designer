/* Add / edit task popup, used on tasks.html and on the project page.
   The form markup is the <template id="task-form-template"> inside those pages. */

function openTaskForm({ task = null, projectId = null, onSaved }) {
  const fragment = $("#task-form-template").content.cloneNode(true);
  const form = fragment.querySelector("form");
  const errorBox = form.querySelector("[data-error]");
  if (projectId) form.querySelector("[data-project-field]").remove();

  const { close } = openModal(task ? "Edit task" : "New task", fragment);
  const f = form.elements;

  f.title.value = task?.title || "";
  f.status.value = task?.status || "todo";
  f.priority.value = task?.priority || "medium";
  f.dueDate.value = toDateInput(task?.dueDate);
  f.description.value = task?.description || "";

  const load = [fillSelect(f.assignedTo, "/users/team", (u) => u.name, "Unassigned", task?.assignedTo?._id || task?.assignedTo)];
  if (!projectId) {
    load.push(fillSelect(f.project, "/projects", (p) => p.title, "Select project", task?.project?._id || task?.project, { sort: "-createdAt" }));
  }
  Promise.all(load).catch((error) => showFormError(errorBox, error.message));

  form.querySelector("[data-cancel]").addEventListener("click", close);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    showFormError(errorBox, "");
    // on edit, null clears the field; on create, empty fields are left out
    const empty = task ? null : undefined;
    const payload = {
      title: f.title.value,
      project: projectId || f.project.value,
      assignedTo: f.assignedTo.value || empty,
      status: f.status.value,
      priority: f.priority.value,
      dueDate: f.dueDate.value || empty,
      description: f.description.value,
    };
    try {
      if (task) await api.put(`/tasks/${task._id}`, payload);
      else await api.post("/tasks", payload);
      toast(task ? "Task updated" : "Task added");
      close();
      onSaved();
    } catch (error) {
      showFormError(errorBox, error.message);
    }
  });
}
