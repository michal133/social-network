require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorHandler');
const Message = require('./models/Message');
const User = require('./models/User');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const groupRoutes = require('./routes/groupRoutes');
const postRoutes = require('./routes/postRoutes');
const messageRoutes = require('./routes/messageRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();
const server = http.createServer(app);

const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const io = new Server(server, {
  cors: { origin: clientUrl, methods: ['GET', 'POST'] },
});

app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/stats', statsRoutes);

app.use((req, res) => res.status(404).json({ message: 'נתיב לא נמצא' }));
app.use(errorHandler);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('לא מורשה'));
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    const user = await User.findById(decoded.id);
    if (!user) return next(new Error('משתמש לא נמצא'));
    socket.user = user;
    socket.join(user._id.toString());
    next();
  } catch {
    next(new Error('טוקן לא תקין'));
  }
});

io.on('connection', (socket) => {
  socket.on('send_message', async ({ recipientId, text }) => {
    try {
      if (!recipientId || !text?.trim()) return;
      const msg = await Message.create({
        sender: socket.user._id,
        recipient: recipientId,
        text: text.trim().slice(0, 2000),
      });
      await msg.populate('sender', 'username displayName');
      await msg.populate('recipient', 'username displayName');
      io.to(recipientId).emit('new_message', msg);
      socket.emit('new_message', msg);
    } catch (err) {
      socket.emit('error_message', { message: 'שליחה נכשלה' });
    }
  });
});

process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));
process.on('uncaughtException', (err) => console.error('Uncaught exception:', err));

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  });
