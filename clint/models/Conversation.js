const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    // Store both Admin and User IDs without an incorrect single-model ref.
    // We always pair exactly two participants: [userId, adminId]
    participants: [{ type: mongoose.Schema.Types.ObjectId, required: true }],
    messages: [{ type: mongoose.Schema.Types.ObjectId, ref: "Message" }],
  },
  { timestamps: true }
);

// Helpful indexes for fast lookups and chronological reads
conversationSchema.index({ participants: 1 });
conversationSchema.index({ updatedAt: -1 });

module.exports = mongoose.model("Conversation", conversationSchema);
