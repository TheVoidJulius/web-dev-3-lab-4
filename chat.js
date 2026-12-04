const jwt = require("jsonwebtoken");

const ROOM = "general";

function setupChat(io) {
  // Only logged in users can connect
  io.use((socket, next) => {
    try {
      socket.user = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      next();
    } catch (err) {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    const { username } = socket.user;

    socket.join(ROOM);
    console.log(`[chat] ${username} joined room ${ROOM}`);
    socket.to(ROOM).emit("info", `${username} joined the chat`);

    socket.on("message", (text) => {
      if (typeof text !== "string" || !text.trim()) return;
      console.log(`[${ROOM}] ${username}: ${text}`);
      io.to(ROOM).emit("message", { username, text });
    });

    socket.on("disconnect", () => {
      console.log(`[chat] ${username} left`);
      io.to(ROOM).emit("info", `${username} left the chat`);
    });
  });
}

module.exports = setupChat;
