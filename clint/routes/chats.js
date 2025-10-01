const express = require("express");
const router = express.Router();
const Conversation = require("../models/Conversation");

// Get conversations for a user
router.get("/conversations", async (req, res) => {
  try {
    const { userId, adminId } = req.query;
    if (!userId) return res.status(400).json({ message: "User ID required" });

    // If adminId provided, match both participants exactly. Else, fallback to any convo containing userId.
    const match = adminId
      ? { participants: { $all: [userId, adminId] } }
      : { participants: { $in: [userId] } };

    const conversation = await Conversation.findOne(match).populate({
      path: "messages",
      options: { sort: { timestamp: 1 } },
    });

    if (!conversation) return res.json({ messages: [] });

    res.json({ messages: conversation.messages });
  } catch (err) {
    res.status(500).json({ message: "Error fetching conversations" });
  }
});

module.exports = router;
