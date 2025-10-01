const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

exports.getConversations = async (req, res) => {
  try {
    const convos = await Conversation.find({ participants: req.user._id }).populate('participants','name email profilePicture');
    res.json(convos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const messages = await Message.find({ conversationId }).sort('createdAt');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { conversationId, receiverId, content } = req.body;
    const message = await Message.create({ conversationId, sender: req.user._id, receiver: receiverId, content });
    // update last message
    if (conversationId) await Conversation.findByIdAndUpdate(conversationId, { lastMessage: content });
    res.json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
