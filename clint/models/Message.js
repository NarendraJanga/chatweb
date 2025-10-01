const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, refPath: "senderModel", required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, refPath: "receiverModel", required: true },
    senderModel: { type: String, enum: ["User", "Admin"], default: "User" },
    receiverModel: { type: String, enum: ["User", "Admin"], default: "Admin" },
    // Keep explicit timestamp for compatibility with existing queries and sorting
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Indexes for fast chronological reads and by participants
messageSchema.index({ timestamp: 1 });
messageSchema.index({ createdAt: 1 });
messageSchema.index({ senderId: 1, receiverId: 1, timestamp: 1 });

module.exports = mongoose.model("Message", messageSchema);
