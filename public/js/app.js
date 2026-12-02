// app.js

/* ===== PART 1: Closures + validation ===== */

// closure: "profile" is private; only these two functions can touch it
function createProfileManager() {
  let profile = { name: "Your Name Here", email: "you@example.com" };
  return {
    getProfile: () => ({ ...profile }),
    updateProfile: (name, email) => { profile = { name: name.trim(), email: email.trim() }; }
  };
}

// each validator returns an error message, or "" if the value is fine
function validateName(name) {
  if (name.trim() === "") return "Please enter your name.";
  if (name.trim().length < 2) return "Your name needs at least 2 characters.";
  return "";
}

function validateEmail(email) {
  if (email.trim() === "") return "Please enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Try something like name@example.com.";
  }
  return "";
}

function validateTask(text) {
  if (text.trim() === "") return "Type a task first, then click Add Task.";
  if (text.trim().length > 80) return "Please keep tasks under 80 characters.";
  return "";
}

// show or clear an error under an input
function showFieldError(input, errorEl, message) {
  errorEl.textContent = message;
  input.classList.toggle("invalid", message !== "");
}

function showStatus(el, message, type) {
  el.textContent = message;
  el.className = "status-message " + type; // "success" or "error"
}

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const nameError = document.getElementById("name-error");
const emailError = document.getElementById("email-error");
const profileStatus = document.getElementById("profile-status");
const profileManager = createProfileManager();

document.getElementById("user-form").addEventListener("submit", function (event) {
  event.preventDefault();

  const nameProblem = validateName(nameInput.value);
  const emailProblem = validateEmail(emailInput.value);
  showFieldError(nameInput, nameError, nameProblem);
  showFieldError(emailInput, emailError, emailProblem);

  if (nameProblem || emailProblem) {
    showStatus(profileStatus, "Almost there! Please fix the highlighted fields.", "error");
    return;
  }

  // save through the closure, then display what it stored
  profileManager.updateProfile(nameInput.value, emailInput.value);
  const saved = profileManager.getProfile();
  document.getElementById("display-name").textContent = saved.name;
  document.getElementById("display-email").textContent = saved.email;
  showStatus(profileStatus, "Profile updated. Nice to meet you, " + saved.name + "!", "success");
});

// clear the red error once the user starts typing again
nameInput.addEventListener("input", () => showFieldError(nameInput, nameError, ""));
emailInput.addEventListener("input", () => showFieldError(emailInput, emailError, ""));


/* ===== PART 2: Array of objects, array methods, JSON ===== */

// another closure: the todos array is private.
// each task is an object: { id, text, priority, done, createdAt }
function createTodoStore() {
  let todos = [];
  let nextId = 1;
  const rank = { high: 1, medium: 2, low: 3 }; // for sorting by priority

  return {
    addTask(text, priority) {
      todos = todos.concat({
        id: nextId++, text: text.trim(), priority, done: false, createdAt: Date.now()
      });
    },

    // MAP: flip done for one task, leave the rest alone
    toggleTask(id) {
      todos = todos.map(t => t.id === id ? { ...t, done: !t.done } : t);
    },

    // FILTER: keep everything except this id
    deleteTask(id) {
      todos = todos.filter(t => t.id !== id);
    },

    clearAll() {
      todos = [];
    },

    // FILTER then SORT (filter returns a new array, so sort won't change todos)
    getVisibleTasks(filterBy, sortBy) {
      return todos
        .filter(t => filterBy === "all" || (filterBy === "done") === t.done)
        .sort((a, b) => {
          if (sortBy === "oldest") return a.id - b.id;
          if (sortBy === "alpha") return a.text.localeCompare(b.text);
          if (sortBy === "priority") return rank[a.priority] - rank[b.priority] || a.id - b.id;
          return b.id - a.id; // newest
        });
    },

    // REDUCE: count total and done in one pass
    getStats() {
      return todos.reduce(
        (totals, t) => ({ total: totals.total + 1, done: totals.done + (t.done ? 1 : 0) }),
        { total: 0, done: 0 }
      );
    },

    // array of objects -> JSON text
    toJSON() {
      return JSON.stringify(todos, null, 2);
    },

    // JSON text -> array of objects
    loadFromJSON(jsonString) {
      const parsed = JSON.parse(jsonString);
      if (!Array.isArray(parsed)) {
        throw new Error("JSON must be a list of tasks.");
      }
      todos = parsed;
      nextId = Math.max(0, ...todos.map(t => t.id)) + 1;
    }
  };
}

const todoText = document.getElementById("todo-text");
const todoError = document.getElementById("todo-error");
const filterSelect = document.getElementById("filter-select");
const sortSelect = document.getElementById("sort-select");
const todoList = document.getElementById("todo-list");
const jsonBox = document.getElementById("json-box");
const jsonStatus = document.getElementById("json-status");
const todoStore = createTodoStore();

// draw the list on the page (called whenever something changes)
function renderTodos() {
  const stats = todoStore.getStats();
  document.getElementById("todo-stats").textContent =
    stats.total + " total · " + stats.done + " done · " + (stats.total - stats.done) + " to go";

  const visible = todoStore.getVisibleTasks(filterSelect.value, sortSelect.value);
  todoList.innerHTML = "";

  if (visible.length === 0) {
    todoList.innerHTML = '<li id="empty-message">Nothing to show yet.</li>';
    return;
  }

  // MAP: turn each task object into an <li>
  visible.map(function (task) {
    const li = document.createElement("li");
    li.className = task.priority + (task.done ? " done" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => { todoStore.toggleTask(task.id); renderTodos(); });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text; // textContent keeps typed HTML from running

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = task.priority;

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.type = "button";
    del.textContent = "✕";
    del.addEventListener("click", () => { todoStore.deleteTask(task.id); renderTodos(); });

    li.append(checkbox, text, badge, del);
    return li;
  }).forEach(li => todoList.appendChild(li));
}

document.getElementById("todo-form").addEventListener("submit", function (event) {
  event.preventDefault();

  const problem = validateTask(todoText.value);
  showFieldError(todoText, todoError, problem);
  if (problem) return;

  todoStore.addTask(todoText.value, document.getElementById("todo-priority").value);
  todoText.value = "";
  renderTodos();
});

todoText.addEventListener("input", () => showFieldError(todoText, todoError, ""));
filterSelect.addEventListener("change", renderTodos);
sortSelect.addEventListener("change", renderTodos);

// JSON buttons
document.getElementById("save-btn").addEventListener("click", function () {
  jsonBox.value = todoStore.toJSON();
  showStatus(jsonStatus, "Saved " + todoStore.getStats().total + " task(s) as JSON.", "success");
});

document.getElementById("load-btn").addEventListener("click", function () {
  try {
    todoStore.loadFromJSON(jsonBox.value);
    renderTodos();
    showStatus(jsonStatus, "Loaded " + todoStore.getStats().total + " task(s) from JSON.", "success");
  } catch (error) {
    showStatus(jsonStatus, error.message, "error");
  }
});

document.getElementById("clear-btn").addEventListener("click", function () {
  todoStore.clearAll();
  renderTodos();
  showStatus(jsonStatus, "All tasks cleared. Click Load from JSON to bring them back.", "success");
});

renderTodos();
