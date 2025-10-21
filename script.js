const addBtn = document.getElementById("addBtn");
const taskInput = document.getElementById("taskInput");
const taskTime = document.getElementById("taskTime");
const activeList = document.getElementById("activeList");
const completedList = document.getElementById("completedList");
const clearAllBtn = document.getElementById("clearAllBtn");

window.addEventListener("DOMContentLoaded", loadTasks);
addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", e => { if (e.key === "Enter") addTask(); });
clearAllBtn.addEventListener("click", clearAllTasks);

function addTask() {
  const text = taskInput.value.trim();
  const time = taskTime.value;

  if (text === "") return alert("Please enter a task!");
  if (time === "") return alert("Please set a deadline!");

  const task = { text, time, completed: false };
  addTaskToDOM(task);
  saveTask(task);
  taskInput.value = "";
  taskTime.value = "";
}

function addTaskToDOM(task) {
  const li = document.createElement("li");
  li.textContent = task.text;

  const timeSpan = document.createElement("span");
  timeSpan.className = "time";
  timeSpan.textContent = `(Due: ${new Date(task.time).toLocaleString()})`;
  li.appendChild(timeSpan);

  
  li.addEventListener("click", () => {
    li.classList.toggle("completed");
    task.completed = !task.completed;
    updateTask(task.text, task.completed);
    renderTasks();
  });

  // Remove
  const removeBtn = document.createElement("button");
  removeBtn.textContent = "Remove";
  removeBtn.classList.add("removeBtn");
  removeBtn.addEventListener("click", e => {
    e.stopPropagation();
    deleteTask(task.text);
    renderTasks();
  });
  li.appendChild(removeBtn);

  // Append to correct section
  if (task.completed) completedList.appendChild(li);
  else activeList.appendChild(li);

  // Check deadline
  checkDeadline(task);
}

function saveTask(task) {
  const tasks = getTasks();
  tasks.push(task);
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function getTasks() {
  return JSON.parse(localStorage.getItem("tasks")) || [];
}

function loadTasks() {
  renderTasks();
}

function renderTasks() {
  activeList.innerHTML = "";
  completedList.innerHTML = "";
  const tasks = getTasks();
  tasks.forEach(addTaskToDOM);
}

function deleteTask(text) {
  let tasks = getTasks();
  tasks = tasks.filter(t => t.text !== text);
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateTask(text, completed) {
  const tasks = getTasks();
  const updated = tasks.map(t => t.text === text ? { ...t, completed } : t);
  localStorage.setItem("tasks", JSON.stringify(updated));
}

function clearAllTasks() {
  if (confirm("Clear all tasks?")) {
    localStorage.removeItem("tasks");
    renderTasks();
  }
}

// ⏰ Check if deadline passed
function checkDeadline(task) {
  const dueTime = new Date(task.time).getTime();
  const now = Date.now();

  if (dueTime <= now && !task.completed) {
    alert(`⏰ Time's up for task: "${task.text}"`);
  } else {
    const timeLeft = dueTime - now;
    setTimeout(() => {
      const tasks = getTasks();
      const stillPending = tasks.find(t => t.text === task.text && !t.completed);
      if (stillPending) {
        alert(`⏰ Time's up for task: "${task.text}"`);
      }
    }, timeLeft);
  }
}
