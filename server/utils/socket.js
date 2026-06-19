const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('./logger');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: [process.env.CLIENT_URL, 'https://meihuamart.com'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // ── Auth middleware for socket ───────────────────────────────────────────────
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.role   = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  // ── Connection handler ───────────────────────────────────────────────────────
  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.userId}`);

    // Join personal room
    socket.join(`user:${socket.userId}`);

    // Join conversation rooms
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conv:${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conv:${conversationId}`);
    });

    // Typing indicator
    socket.on('typing', ({ conversationId, isTyping }) => {
      socket.to(`conv:${conversationId}`).emit('typing', {
        userId: socket.userId,
        isTyping,
      });
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.userId}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

// ── Emit to specific user ─────────────────────────────────────────────────────
const emitToUser = (userId, event, data) => {
  getIO().to(`user:${userId}`).emit(event, data);
};

// ── Emit to conversation room ─────────────────────────────────────────────────
const emitToConversation = (conversationId, event, data) => {
  getIO().to(`conv:${conversationId}`).emit(event, data);
};

module.exports = { initSocket, getIO, emitToUser, emitToConversation };
