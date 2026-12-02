// js/users.js
// Community Directory: fetch users and show them as cards.

const usersGrid = document.getElementById("users-grid");
const usersMessage = document.getElementById("users-message");
const viewAllBtn = document.getElementById("view-all-btn");

let allUsers = [];
let showAll = false;

function setMessage(text, type) {
  usersMessage.textContent = text;
  usersMessage.className = "status-message " + type; // loading, error, empty, success
}

async function loadUsers() {
  setMessage("Loading data…", "loading");
  try {
    allUsers = await api.getUsers();
    if (allUsers.length === 0) {
      setMessage("No results found.", "empty");
      return;
    }
    setMessage("", "");
    renderUsers();
  } catch (error) {
    console.error(error);
    setMessage("Sorry, we couldn't load the users. Please try again later.", "error");
  }
}

function renderUsers() {
  const visible = showAll ? allUsers : allUsers.slice(0, 3);

  // the data comes from our API, so a template string is fine here
  usersGrid.innerHTML = visible.map((user) => `
    <article class="user-card">
      <h3>${user.name}</h3>
      <p>${user.email}</p>
      <div class="details" hidden>
        <p>Phone: ${user.phone}</p>
        <p>Company: ${user.company.name}</p>
        <p>City: ${user.address.city}</p>
      </div>
      <button type="button" class="details-btn" title="Show or hide more info">See Details</button>
      <button type="button" class="save-btn" data-id="${user.id}" title="Send to the mock API">Save</button>
    </article>
  `).join("");

  viewAllBtn.hidden = false;
  viewAllBtn.textContent = showAll ? "Show Less" : "View All (" + allUsers.length + ")";
}

viewAllBtn.addEventListener("click", () => {
  showAll = !showAll;
  renderUsers();
});

// one listener handles the buttons on every card
usersGrid.addEventListener("click", async (event) => {
  const button = event.target;

  if (button.classList.contains("details-btn")) {
    const details = button.parentElement.querySelector(".details");
    details.hidden = !details.hidden;
    button.textContent = details.hidden ? "See Details" : "Hide Details";
  }

  if (button.classList.contains("save-btn")) {
    const user = allUsers.find((u) => u.id === Number(button.dataset.id));
    try {
      await api.saveContact(user);
      setMessage("Saved " + user.name + "!", "success");
    } catch (error) {
      console.error(error);
      setMessage("Could not save " + user.name + ". Please try again.", "error");
    }
  }
});

loadUsers();
