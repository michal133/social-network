const User = require('../models/User');

exports.list = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).limit(100);
    res.json(users);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    if (req.params.id !== req.user._id.toString()) {
      const user = await User.findById(req.params.id).select('username displayName bio friends');
      if (!user) return res.status(404).json({ message: 'משתמש לא נמצא' });
      return res.json(user);
    }
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    if (req.params.id !== req.user._id.toString()) {
      return res.status(403).json({ message: 'ניתן לערוך רק את הפרופיל שלך' });
    }
    const allowed = ['displayName', 'email', 'bio'];
    const updates = {};
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    });
    if (req.body.password) {
      if (req.body.password.length < 6) {
        return res.status(400).json({ message: 'סיסמה חייבת להכיל לפחות 6 תווים' });
      }
      updates.password = req.body.password;
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');
    res.json(user);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    if (req.params.id !== req.user._id.toString()) {
      return res.status(403).json({ message: 'ניתן למחוק רק את החשבון שלך' });
    }
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'המשתמש נמחק' });
  } catch (err) {
    next(err);
  }
};

exports.search = async (req, res, next) => {
  try {
    const { username, displayName, topic } = req.query;
    const filter = {};
    if (username) filter.username = new RegExp(username, 'i');
    if (displayName) filter.displayName = new RegExp(displayName, 'i');
    if (topic) filter.bio = new RegExp(topic, 'i');
    const users = await User.find(filter).select('username displayName bio').limit(50);
    res.json(users);
  } catch (err) {
    next(err);
  }
};

exports.addFriend = async (req, res, next) => {
  try {
    const friendId = req.params.friendId;
    if (friendId === req.user._id.toString()) {
      return res.status(400).json({ message: 'לא ניתן להוסיף את עצמך' });
    }
    const friend = await User.findById(friendId);
    if (!friend) return res.status(404).json({ message: 'משתמש לא נמצא' });
    if (!req.user.friends) req.user.friends = [];
    if (req.user.friends.some((f) => f.toString() === friendId)) {
      return res.status(400).json({ message: 'כבר ברשימת החברים' });
    }
    req.user.friends.push(friendId);
    await req.user.save();
    const updated = await User.findById(req.user._id).select('-password');
    res.json(updated);
  } catch (err) {
    next(err);
  }
};
