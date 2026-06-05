import express from "express";
import http from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let users = [];

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // ── User joins chat ──────────────────────────────────────
  socket.on("joined-user", (userName) => {
    console.log("User joined:", userName);

    users.push({ id: socket.id, userName });

    io.emit("user-joined", userName);
    io.emit("online-users", users.length);
  });

  // ── Message received ─────────────────────────────────────
  // message is an object: { text, sender }
  socket.on("send-message", (message) => {
    console.log("Message received:", message);
    // broadcast to ALL (sender filters on client side)
    io.emit("receive-message", message);
  });

  // ── Typing indicator ─────────────────────────────────────
  socket.on("typing", (typist) => {
    socket.broadcast.emit("someone-typing", typist);
  });

  // ── Disconnect ────────────────────────────────────────────
  socket.on("disconnect", () => {
    const disconnectedUser = users.find((user) => user.id === socket.id);
    users = users.filter((user) => user.id !== socket.id);

    console.log("User disconnected:", disconnectedUser?.userName);

    io.emit("user-left", disconnectedUser?.userName);
    io.emit("online-users", users.length);
  });
});

server.listen(process.env.PORT || 3000, () => {
  console.log(`Server is running on port ${process.env.PORT || 3000}`);
});