require("dotenv").config({ quiet: true });

const http = require("http");
const path = require("path");
const express = require("express");
const { Server } = require("socket.io");

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error("JWT_SECRET or MONGO_URI is missing. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const connectDB = require("./db");
const setupChat = require("./chat");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/notes", require("./routes/notes"));
app.use("/api/admin", require("./routes/admin"));

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  // CastError = the id in the URL is not a valid MongoDB id
  if (err.name === "CastError" || err.status === 400) {
    return res.status(400).json({ message: "Invalid request" });
  }
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

setupChat(io);

const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
