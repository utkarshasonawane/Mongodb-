const express = require('express');
const { body } = require('express-validator');
const exchangeController = require('../controllers/exchangeController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.post(
  '/requests',
  [
    body('receiverId').notEmpty().withMessage('Receiver is required.'),
    body('skillOffered').trim().notEmpty().withMessage('Skill offered is required.'),
    body('skillRequested').trim().notEmpty().withMessage('Skill requested is required.'),
  ],
  validate,
  exchangeController.createRequest
);

router.get('/requests/received', exchangeController.getReceivedRequests);
router.get('/requests/sent', exchangeController.getSentRequests);
router.put('/requests/:id/accept', exchangeController.acceptRequest);
router.put('/requests/:id/reject', exchangeController.rejectRequest);
router.put('/requests/:id/cancel', exchangeController.cancelRequest);

router.get('/', exchangeController.getExchanges);
router.get('/:id', exchangeController.getExchangeById);
router.put('/:id/complete', exchangeController.completeExchange);

module.exports = router;
