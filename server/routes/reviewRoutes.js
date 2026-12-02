const express = require('express');
const { body } = require('express-validator');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.get('/overview', protect, reviewController.getMyReviewsOverview);
router.post(
  '/',
  protect,
  [
    body('exchangeId').notEmpty().withMessage('Exchange ID is required.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('comment').trim().notEmpty().withMessage('Review feedback is required.'),
  ],
  validate,
  reviewController.createReview
);
router.get('/:userId', reviewController.getUserReviews);

module.exports = router;
