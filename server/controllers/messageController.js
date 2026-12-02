const Message = require('../models/Message');
const Exchange = require('../models/Exchange');
const { createNotification } = require('../services/notificationService');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const verifyExchangeParticipant = async (exchangeId, userId) => {
  const exchange = await Exchange.findById(exchangeId);
  if (!exchange) throw new AppError('Exchange not found.', 404);

  const isParticipant = exchange.participants.some((p) => String(p) === String(userId));
  if (!isParticipant) {
    throw new AppError('Only members of an accepted exchange can access this chat.', 403);
  }
  if (exchange.status === 'Cancelled') {
    throw new AppError('This exchange was cancelled.', 400);
  }
  return exchange;
};

exports.getMessages = asyncHandler(async (req, res) => {
  const { exchangeId } = req.params;
  await verifyExchangeParticipant(exchangeId, req.user._id);

  await Message.updateMany(
    { exchange: exchangeId, receiver: req.user._id, isRead: false },
    { isRead: true }
  );

  const messages = await Message.find({ exchange: exchangeId })
    .populate('sender', 'name profileImage')
    .populate('receiver', 'name profileImage')
    .sort({ createdAt: 1 });

  const io = req.app.get('io');
  if (io) {
    io.to(`exchange:${exchangeId}`).emit('messages:read', {
      exchangeId,
      readBy: String(req.user._id),
    });
  }

  res.json({
    success: true,
    messages,
  });
});

exports.sendMessage = asyncHandler(async (req, res) => {
  const { exchangeId, message } = req.body;
  if (!message || !message.trim()) {
    throw new AppError('Message text cannot be empty.', 400);
  }

  const exchange = await verifyExchangeParticipant(exchangeId, req.user._id);
  const receiverId = exchange.participants.find((p) => String(p) !== String(req.user._id));

  const created = await Message.create({
    exchange: exchange._id,
    sender: req.user._id,
    receiver: receiverId,
    message: message.trim(),
  });

  const populated = await Message.findById(created._id)
    .populate('sender', 'name profileImage')
    .populate('receiver', 'name profileImage');

  const io = req.app.get('io');
  if (io) {
    io.to(`exchange:${String(exchange._id)}`).emit('message:receive', populated);
    io.to(`user:${String(receiverId)}`).emit('message:alert', {
      exchangeId: String(exchange._id),
      message: populated,
    });
  }

  await createNotification({
    recipient: receiverId,
    type: 'new_message',
    title: `New message from ${req.user.name}`,
    message: message.trim().slice(0, 90),
    link: `/messages?exchange=${exchange._id}`,
  });

  res.status(201).json({
    success: true,
    message: populated,
  });
});

exports.getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Message.countDocuments({ receiver: req.user._id, isRead: false });
  res.json({ success: true, unreadCount: count });
});
