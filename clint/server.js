const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/users", require("./routes/users"));
app.use("/api/admins", require("./routes/admins"));
app.use("/api/chats", require("./routes/chats"));

// Models
const Message = require("./models/Message");
const Conversation = require("./models/Conversation");
const Admin = require("./models/Admin");

const server = http.createServer(app);

// Ensure at least one admin exists
(async () => {
  try {
    const count = await Admin.countDocuments();
    if (count === 0) {
      const seed = {
        name: process.env.DEFAULT_ADMIN_NAME || "Support",
        email: process.env.DEFAULT_ADMIN_EMAIL || "support@example.com",
        password: process.env.DEFAULT_ADMIN_PASSWORD || "password123",
        role: "admin",
      };
      await Admin.create(seed);
      console.log("👤 Seeded default admin:", seed.email);
    }
  } catch (e) {
    console.error("Admin seed error:", e.message);
  }
})();
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_ORIGIN || "http://localhost:3000", methods: ["GET", "POST"] },
});

// Simple in-memory presence tracking
const connections = new Map(); // socket.id -> { id, role }
const onlineAdmins = new Set();
const onlineUsers = new Set();

io.on("connection", (socket) => {
  console.log("🔗 Client connected:", socket.id);

  // Send presence snapshot to the newly connected client
  socket.emit("presence:snapshot", {
    admins: Array.from(onlineAdmins),
    users: Array.from(onlineUsers),
  });

  // No server-side deletion for conversations; chats persist

  socket.on("join", (payload) => {
    try {
      // Backward compatibility: allow join with a raw ID string
      const info =
        typeof payload === "string"
          ? { id: payload, role: "user" }
          : payload && typeof payload === "object"
          ? payload
          : null;
      if (!info?.id) return;

      const { id, role } = info;
      connections.set(socket.id, { id, role });
      socket.join(id);
      if (role === "admin") onlineAdmins.add(id);
      if (role === "user") onlineUsers.add(id);
      console.log(`✅ ${id} joined as ${role}`);

      io.emit("presence:update", { id, role, online: true });
    } catch (e) {
      console.error("join error", e);
    }
  });

  socket.on("message:new", async (data) => {
    try {
      const { senderId, receiverId, content, senderRole, receiverRole } = data;

      const message = new Message({
        senderId,
        receiverId,
        content,
        senderModel: senderRole === "Admin" ? "Admin" : "User",
        receiverModel: receiverRole === "Admin" ? "Admin" : "User",
      });
      await message.save();

      let conversation = await Conversation.findOne({
        participants: { $all: [senderId, receiverId] },
      });
      if (!conversation) {
        conversation = new Conversation({ participants: [senderId, receiverId], messages: [] });
      }
      conversation.messages.push(message._id);
      await conversation.save();

      io.to(senderId).emit("message:receive", message);
      io.to(receiverId).emit("message:receive", message);
    } catch (err) {
      console.error("Error saving message:", err);
    }
  });

  // Typing indicators
  socket.on("typing", (data) => {
    try {
      const { fromId, toId, typing } = data || {};
      if (!fromId || !toId) return;
      io.to(toId).emit("typing", { fromId, typing: !!typing });
    } catch (e) {
      console.error("typing event error", e);
    }
  });

  socket.on("disconnect", () => {
    const info = connections.get(socket.id);
    if (info) {
      const { id, role } = info;
      if (role === "admin") onlineAdmins.delete(id);
      if (role === "user") onlineUsers.delete(id);
      io.emit("presence:update", { id, role, online: false });
      connections.delete(socket.id);
      console.log(`❌ Client disconnected: ${socket.id} (${id}:${role})`);
    } else {
      console.log("❌ Client disconnected:", socket.id);
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
