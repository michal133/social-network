const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'נדרשת התחברות' });
    }
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'משתמש לא נמצא' });
    if (!user.friends) user.friends = [];
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'טוקן לא תקין' });
  }
};

module.exports = { auth };
