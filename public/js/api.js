// js/api.js
// All fetch() calls live here. In the Express module, change
// API_BASE_URL to "/api" and build matching routes.

const API_BASE_URL = "https://jsonplaceholder.typicode.com";

async function request(path, options) {
  // fake delay so "Loading data…" is visible (remove later)
  await new Promise((resolve) => setTimeout(resolve, 500));

  const response = await fetch(API_BASE_URL + path, options);
  if (!response.ok) {
    throw new Error("Request failed with status " + response.status);
  }
  return response.json();
}

const api = {
  getUsers() {
    return request("/users");
  },

  // mock save: JSONPlaceholder pretends to store it and returns an id
  saveContact(user) {
    return request("/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: user.name, email: user.email })
    });
  }
};
