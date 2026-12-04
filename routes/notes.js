const express = require("express");
const Note = require("../models/Note");
const events = require("../events");
const { requireLogin } = require("../middleware/auth");

const router = express.Router();

// Every notes route needs a valid token
router.use(requireLogin);

function checkNote(req, res, next) {
  const { title, content } = req.body || {};
  if (![title, content].every((v) => typeof v === "string" && v.trim())) {
    return res.status(400).json({ message: "Title and content are required" });
  }
  next();
}

// GET /api/notes
router.get("/", async (req, res) => {
  const notes = await Note.find({ user: req.user.id });
  res.json(notes);
});

// GET /api/notes/:id
// Searching by user as well means nobody can open another user's note
router.get("/:id", async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
  if (!note) return res.status(404).json({ message: "Note not found" });
  res.json(note);
});

// POST /api/notes
router.post("/", checkNote, async (req, res) => {
  const { title, content } = req.body;
  const note = await Note.create({ title, content, user: req.user.id });
  events.emit("noteCreated", req.user, note);
  res.status(201).json(note);
});

// PUT /api/notes/:id
router.put("/:id", checkNote, async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
  if (!note) return res.status(404).json({ message: "Note not found" });

  note.title = req.body.title;
  note.content = req.body.content;
  await note.save();
  res.json(note);
});

// DELETE /api/notes/:id
router.delete("/:id", async (req, res) => {
  const result = await Note.deleteOne({ _id: req.params.id, user: req.user.id });
  if (result.deletedCount === 0) return res.status(404).json({ message: "Note not found" });
  res.json({ message: "Note deleted" });
});

module.exports = router;
