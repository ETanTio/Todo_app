let tasks = [];
let selectedTaskId = null;

async function loadTasks() {
  try {
    const res = await fetch("/todos");
    if (!res.ok) throw new Error(await res.text());
    tasks = await res.json();
    renderTasks();
  } catch (err) {
    console.error("Error loading tasks:", err);
    alert("Failed to load tasks. Check console for details.");
  }
}

async function addTask() {
  const input = document.getElementById("newTaskInput");
  const title = input.value.trim();
  if (!title) return alert("Please enter a task title.");

  try {
    const res = await fetch("/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').content
      },
      body: JSON.stringify({ title })
    });

    if (!res.ok) throw new Error(await res.text());
    input.value = "";
    await loadTasks();
  } catch (err) {
    console.error("Error adding task:", err);
    alert("Failed to add task. Check console for details.");
  }
}

async function updateSelectedTaskStatus(newStatus) {
  if (!selectedTaskId) return alert("Please select a task first.");

  try {
    const res = await fetch(`/todos/${selectedTaskId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').content
      },
      body: JSON.stringify({ status: newStatus })
    });

    if (!res.ok) throw new Error(await res.text());
    selectedTaskId = null;
    updateSelectedDisplay();
    await loadTasks();
  } catch (err) {
    console.error("Error updating task:", err);
    alert("Failed to update task. Check console for details.");
  }
}

async function deleteTask(id) {
  try {
    const res = await fetch(`/todos/${id}`, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').content
      }
    });

    if (!res.ok) throw new Error(await res.text());
    await loadTasks();
  } catch (err) {
    console.error("Error deleting task:", err);
    alert("Failed to delete task. Check console for details.");
  }
}

function renderTasks() {
  document.getElementById("todo").innerHTML = "<h2>To Do</h2>";
  document.getElementById("inprogress").innerHTML = "<h2>In Progress</h2>";
  document.getElementById("done").innerHTML = "<h2>Done</h2>";

  tasks.forEach(task => {
    const taskElement = document.createElement("div");
    taskElement.classList.add("task", task.status.toLowerCase());
    taskElement.textContent = task.title;

    if (task.id === selectedTaskId) taskElement.classList.add("selected");

    taskElement.addEventListener("click", () => {
      selectedTaskId = (selectedTaskId === task.id) ? null : task.id;
      updateSelectedDisplay();
      renderTasks();
    });

    const delBtn = document.createElement("button");
    delBtn.textContent = "❌";
    delBtn.style.float = "right";
    delBtn.onclick = (e) => {
      e.stopPropagation();
      deleteTask(task.id);
    };
    taskElement.appendChild(delBtn);

    document.getElementById(task.status.toLowerCase()).appendChild(taskElement);
  });

  document.getElementById("todoCount").textContent = tasks.filter(t => t.status === "ToDo").length;
  document.getElementById("inprogressCount").textContent = tasks.filter(t => t.status === "InProgress").length;
  document.getElementById("doneCount").textContent = tasks.filter(t => t.status === "Done").length;
}

function updateSelectedDisplay() {
  const display = document.getElementById("selectedTaskDisplay");
  if (!selectedTaskId) {
    display.textContent = "No task selected";
  } else {
    const task = tasks.find(t => t.id === selectedTaskId);
    display.textContent = task ? ("Selected: " + task.title) : "No task selected";
  }
}

document.addEventListener("DOMContentLoaded", loadTasks);
