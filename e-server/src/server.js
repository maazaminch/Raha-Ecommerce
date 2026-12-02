import "dotenv/config";
import http from "node:http";
import { Server } from "socket.io";

import app from "./app.js";
import { connectDB } from "./config/db.js";
import GuestSessionService from "./modules/cart/guest-session.services.js";

const PORT = process.env.PORT || 5000;

await connectDB();

const guestSessionCleanup = setInterval(
  () => {
    GuestSessionService.cleanupExpiredSessions().catch((error) => {
      console.error("Guest session cleanup failed", error);
    });
  },
  60 * 60 * 1000
);
guestSessionCleanup.unref();

const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  },
});

// Attach Socket.io instance to app for access in controllers/services if needed
app.set("io", io);

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(
    `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`
  );
});
