const Notification = require('../models/Notification');

let ioInstance = null;

const setSocketIO = (io) => {
  ioInstance = io;
};

const createNotification = async ({ recipient, type = 'system', title, message, link = '' }, session = null) => {
  const payload = { recipient, type, title, message, link };
  let notification;

  if (session) {
    const created = await Notification.create([payload], { session });
    notification = created[0];
  } else {
    notification = await Notification.create(payload);
  }

  if (ioInstance && recipient) {
    ioInstance.to(`user:${String(recipient)}`).emit('notification:new', notification);
  }

  return notification;
};

module.exports = { setSocketIO, createNotification };
