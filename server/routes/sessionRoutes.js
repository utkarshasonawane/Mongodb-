const express = require('express');
const { body } = require('express-validator');
const sessionController = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.post(
  '/',
  [
    body('exchangeId').notEmpty().withMessage('Exchange ID is required.'),
    body('title').trim().notEmpty().withMessage('Session title is required.'),
    body('date').notEmpty().withMessage('Date is required.'),
    body('startTime').trim().notEmpty().withMessage('Start time is required.'),
  ],
  validate,
  sessionController.createSession
);
router.get('/', sessionController.getSessions);
router.put('/:id', sessionController.updateSession);
router.delete('/:id', sessionController.deleteSession);

module.exports = router;
