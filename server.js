// server.js
// Serves the dashboard's static files from /public.
// Elastic Beanstalk tells the app which port to use through process.env.PORT.

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => res.send("OK"));

app.listen(PORT, () => {
  console.log("Dashboard running on port " + PORT);
});
