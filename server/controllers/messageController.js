const Message = require('../models/Message');

const conversationFilter = (userId, otherId) => ({
  $or: [
    { sender: userId, recipient: otherId },
    { sender: otherId, recipient: userId },
  ],
});

exports.history = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const messages = await Message.find(conversationFilter(req.user._id, userId))
      .sort({ createdAt: 1 })
      .populate('sender', 'username displayName')
      .populate('recipient', 'username displayName')
      .limit(200);
    res.json(messages);
  } catch (err) {
    next(err);
  }
};

exports.conversations = async (req, res, next) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { recipient: req.user._id }],
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'username displayName')
      .populate('recipient', 'username displayName');

    const seen = new Set();
    const list = [];
    for (const m of messages) {
      const other =
        m.sender._id.toString() === req.user._id.toString() ? m.recipient : m.sender;
      const key = other._id.toString();
      if (!seen.has(key)) {
        seen.add(key);
        list.push({ user: other, lastMessage: m });
      }
    }
    res.json(list);
  } catch (err) {
    next(err);
  }
};
