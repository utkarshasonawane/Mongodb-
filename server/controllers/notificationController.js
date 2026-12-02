const Notification = require('../models/Notification');
const ContactMessage = require('../models/ContactMessage');
const { sendEmail } = require('../utils/email');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

exports.getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .limit(40);
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });

  res.json({
    success: true,
    unreadCount,
    notifications,
  });
});

exports.markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) throw new AppError('Notification not found.', 404);
  res.json({ success: true, notification });
});

exports.markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true, message: 'All notifications marked as read.' });
});

exports.submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const saved = await ContactMessage.create({ name, email, subject, message });

  await sendEmail({
    to: process.env.EMAIL_FROM || 'support@skillbloom.app',
    subject: `[SkillBloom Contact] ${subject}`,
    html: `<p><strong>From:</strong> ${name} (${email})</p><p>${message}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Our team has received your message.',
    contact: saved,
  });
});
