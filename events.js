const EventEmitter = require("events");

const events = new EventEmitter();

events.on("userSignedUp", (user) => {
  console.log(`[event] new user signed up: ${user.username}`);
});

events.on("userLoggedIn", (user) => {
  console.log(`[event] ${user.username} logged in`);
});

events.on("noteCreated", (user, note) => {
  console.log(`[event] ${user.username} created note "${note.title}"`);
});

module.exports = events;
