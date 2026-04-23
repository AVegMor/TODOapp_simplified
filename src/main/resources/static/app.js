const form = document.getElementById("task-form");
const titleInput = document.getElementById("title");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const taskCounter = document.getElementById("task-counter");

async function loadTasks() {
  const response = await fetch("/api/tasks");
  const tasks = await response.json();
  taskList.innerHTML = "";

  taskCounter.textContent = `${tasks.length} tarea${tasks.length === 1 ? "" : "s"}`;
  emptyState.hidden = tasks.length !== 0;

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex align-items-center justify-content-between";

    const left = document.createElement("div");
    left.className = "form-check mb-0 flex-grow-1";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "form-check-input me-2";
    checkbox.id = `task-${task.id}`;
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => toggleTask(task.id, checkbox.checked));

    const label = document.createElement("label");
    label.className = "form-check-label";
    label.htmlFor = checkbox.id;
    label.textContent = task.title;
    if (task.completed) {
      label.classList.add("text-decoration-line-through", "text-muted");
    }

    left.appendChild(checkbox);
    left.appendChild(label);

    const removeButton = document.createElement("button");
    removeButton.className = "btn btn-sm btn-outline-danger";
    removeButton.textContent = "Eliminar";
    removeButton.addEventListener("click", () => deleteTask(task.id));

    li.appendChild(left);
    li.appendChild(removeButton);
    taskList.appendChild(li);
  });
}

async function createTask(title) {
  await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  await loadTasks();
}

async function toggleTask(id, completed) {
  await fetch(`/api/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
  await loadTasks();
}

async function deleteTask(id) {
  await fetch(`/api/tasks/${id}`, { method: "DELETE" });
  await loadTasks();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;
  await createTask(title);
  titleInput.value = "";
  titleInput.focus();
});

loadTasks();
