const express = require('express');
const { body } = require('express-validator');
const messageController = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.get('/unread/count', messageController.getUnreadCount);
router.get('/:exchangeId', messageController.getMessages);
router.post(
  '/',
  [
    body('exchangeId').notEmpty().withMessage('Exchange ID is required.'),
    body('message').trim().notEmpty().withMessage('Message cannot be empty.'),
  ],
  validate,
  messageController.sendMessage
);

module.exports = router;
