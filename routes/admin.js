const express = require("express");
const User = require("../models/User");
const { requireLogin, requireRole } = require("../middleware/auth");

const router = express.Router();

// GET /api/admin/users
router.get("/users", requireLogin, requireRole("admin"), async (req, res) => {
  const users = await User.find({}, "username email role");
  res.json(users);
});

module.exports = router;
