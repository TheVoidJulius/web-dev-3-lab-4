const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

// Signup only makes normal users, so the admin is created from .env
async function createAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  const admin = await User.findOne({ role: "admin" });
  if (admin) return;

  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await User.create({ username: "admin", email: ADMIN_EMAIL, password: hash, role: "admin" });
}

async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
  await createAdmin();
}

module.exports = connectDB;
