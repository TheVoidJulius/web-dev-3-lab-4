const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const events = require("../events");
const { requireLogin } = require("../middleware/auth");

const router = express.Router();

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  const { username, email, password } = req.body || {};

  if (![username, email, password].every((v) => typeof v === "string" && v.trim())) {
    return res.status(400).json({ message: "Username, email and password are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const name = username.trim();
  const mail = email.trim().toLowerCase();

  const existing = await User.findOne({ $or: [{ email: mail }, { username: name }] });
  if (existing) {
    return res.status(409).json({ message: "Username or email already in use" });
  }

  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ username: name, email: mail, password: hash });

  events.emit("userSignedUp", user);
  res.status(201).json({
    message: "User registered",
    user: { id: user._id, username: user.username, email: user.email, role: user.role }
  });
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  events.emit("userLoggedIn", user);
  res.json({ message: "Login successful", token });
});

// GET /api/auth/me
router.get("/me", requireLogin, async (req, res) => {
  const user = await User.findById(req.user.id, "username email role");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

module.exports = router;
