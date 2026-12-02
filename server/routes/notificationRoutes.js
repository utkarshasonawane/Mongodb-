const express = require('express');
const { body } = require('express-validator');
const notificationController = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/contact',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('message').trim().notEmpty().withMessage('Message is required.'),
  ],
  validate,
  notificationController.submitContact
);

router.get('/notifications', protect, notificationController.getNotifications);
router.put('/notifications/read-all', protect, notificationController.markAllAsRead);
router.put('/notifications/:id/read', protect, notificationController.markAsRead);

module.exports = router;
