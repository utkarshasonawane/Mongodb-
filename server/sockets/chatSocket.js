const { verifyToken } = require('../utils/jwt');
const Exchange = require('../models/Exchange');
const Message = require('../models/Message');
const { createNotification } = require('../services/notificationService');

const onlineUsers = new Map(); // userId -> Set<socketId>

const getOnlineUserIds = () => Array.from(onlineUsers.keys());

const initChatSocket = (io) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) {
        return next(new Error('Authentication token required'));
      }
      const decoded = verifyToken(token);
      socket.userId = String(decoded.id);
      next();
    } catch {
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;

    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId).add(socket.id);
    socket.join(`user:${userId}`);

    io.emit('users:online', getOnlineUserIds());

    socket.on('exchange:join', async (exchangeId) => {
      try {
        const exchange = await Exchange.findById(exchangeId);
        if (!exchange) return;
        const isParticipant = exchange.participants.some((p) => String(p) === userId);
        if (isParticipant) {
          socket.join(`exchange:${exchangeId}`);
        }
      } catch {
        // Ignore invalid room join
      }
    });

    socket.on('exchange:leave', (exchangeId) => {
      socket.leave(`exchange:${exchangeId}`);
    });

    socket.on('typing:start', ({ exchangeId }) => {
      if (!exchangeId) return;
      socket.to(`exchange:${exchangeId}`).emit('typing:start', { exchangeId, userId });
    });

    socket.on('typing:stop', ({ exchangeId }) => {
      if (!exchangeId) return;
      socket.to(`exchange:${exchangeId}`).emit('typing:stop', { exchangeId, userId });
    });

    socket.on('message:send', async ({ exchangeId, message }, callback) => {
      try {
        if (!exchangeId || !message || !message.trim()) {
          if (callback) callback({ ok: false, error: 'Message cannot be empty.' });
          return;
        }

        const exchange = await Exchange.findById(exchangeId);
        if (!exchange || exchange.status === 'Cancelled') {
          if (callback) callback({ ok: false, error: 'Exchange unavailable.' });
          return;
        }

        const isParticipant = exchange.participants.some((p) => String(p) === userId);
        if (!isParticipant) {
          if (callback) callback({ ok: false, error: 'Unauthorized.' });
          return;
        }

        const receiverId = exchange.participants.find((p) => String(p) !== userId);
        const created = await Message.create({
          exchange: exchange._id,
          sender: userId,
          receiver: receiverId,
          message: message.trim(),
        });

        const populated = await Message.findById(created._id)
          .populate('sender', 'name profileImage')
          .populate('receiver', 'name profileImage');

        io.to(`exchange:${exchangeId}`).emit('message:receive', populated);
        io.to(`user:${String(receiverId)}`).emit('message:alert', {
          exchangeId,
          message: populated,
        });

        await createNotification({
          recipient: receiverId,
          type: 'new_message',
          title: `New message from ${populated.sender.name}`,
          message: message.trim().slice(0, 90),
          link: `/messages?exchange=${exchangeId}`,
        });

        if (callback) callback({ ok: true, message: populated });
      } catch (err) {
        if (callback) callback({ ok: false, error: err.message });
      }
    });

    socket.on('messages:markRead', async ({ exchangeId }) => {
      try {
        await Message.updateMany(
          { exchange: exchangeId, receiver: userId, isRead: false },
          { isRead: true }
        );
        io.to(`exchange:${exchangeId}`).emit('messages:read', {
          exchangeId,
          readBy: userId,
        });
      } catch {
        // Ignore read update errors
      }
    });

    socket.on('disconnect', () => {
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
        }
      }
      io.emit('users:online', getOnlineUserIds());
    });
  });
};

module.exports = { initChatSocket, getOnlineUserIds };
