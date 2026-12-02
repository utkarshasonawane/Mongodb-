const mongoose = require('mongoose');
const Review = require('../models/Review');
const Exchange = require('../models/Exchange');
const User = require('../models/User');
const { createNotification } = require('../services/notificationService');
const { runWithTransaction } = require('../utils/transaction');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

exports.createReview = asyncHandler(async (req, res) => {
  const { exchangeId, rating, comment } = req.body;

  const review = await runWithTransaction(async (session) => {
    const exchangeQuery = Exchange.findById(exchangeId);
    const exchange = session ? await exchangeQuery.session(session) : await exchangeQuery;

    if (!exchange) throw new AppError('Exchange not found.', 404);
    if (exchange.status !== 'Completed') {
      throw new AppError('Reviews can only be submitted for completed exchanges.', 400);
    }

    const isParticipant = exchange.participants.some((p) => String(p) === String(req.user._id));
    if (!isParticipant) {
      throw new AppError('Only exchange participants can submit a review.', 403);
    }

    const existingQuery = Review.findOne({ exchange: exchangeId, reviewer: req.user._id });
    const existing = session ? await existingQuery.session(session) : await existingQuery;
    if (existing) {
      throw new AppError('You have already submitted a review for this exchange.', 409);
    }

    const reviewedUserId = exchange.participants.find((p) => String(p) !== String(req.user._id));

    let createdReview;
    const payload = {
      exchange: exchange._id,
      reviewer: req.user._id,
      reviewedUser: reviewedUserId,
      rating: Number(rating),
      comment: comment.trim(),
    };

    if (session) {
      const created = await Review.create([payload], { session });
      createdReview = created[0];
    } else {
      createdReview = await Review.create(payload);
    }

    // Recompute reviewed user's rating average & count via aggregation
    const aggPipeline = [
      { $match: { reviewedUser: new mongoose.Types.ObjectId(reviewedUserId), isFlagged: false } },
      { $group: { _id: '$reviewedUser', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ];
    const agg = session ? await Review.aggregate(aggPipeline).session(session) : await Review.aggregate(aggPipeline);

    const avgRating = agg[0]?.avg ? Number(agg[0].avg.toFixed(2)) : Number(rating);
    const count = agg[0]?.count || 1;

    await User.updateOne(
      { _id: reviewedUserId },
      { ratingAverage: avgRating, ratingCount: count },
      session ? { session } : {}
    );

    await createNotification(
      {
        recipient: reviewedUserId,
        type: 'review_received',
        title: `New ${rating}-Star Review Received`,
        message: `${req.user.name} left feedback on your completed skill exchange.`,
        link: '/reviews',
      },
      session
    );

    return createdReview;
  });

  const populated = await Review.findById(review._id)
    .populate('reviewer', 'name profileImage profession location')
    .populate('reviewedUser', 'name profileImage profession');

  res.status(201).json({
    success: true,
    message: 'Thank you for sharing your review!',
    review: populated,
  });
});

exports.getUserReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ reviewedUser: req.params.userId, isFlagged: false })
    .populate('reviewer', 'name profileImage profession location')
    .populate('exchange', 'skills completedAt')
    .sort({ createdAt: -1 });

  const total = reviews.length;
  const average = total > 0 ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1)) : 0;

  res.json({
    success: true,
    average,
    total,
    reviews,
  });
});

exports.getMyReviewsOverview = asyncHandler(async (req, res) => {
  const [received, given, eligibleExchanges] = await Promise.all([
    Review.find({ reviewedUser: req.user._id, isFlagged: false })
      .populate('reviewer', 'name profileImage profession location')
      .populate('exchange', 'skills completedAt')
      .sort({ createdAt: -1 }),
    Review.find({ reviewer: req.user._id })
      .populate('reviewedUser', 'name profileImage profession location')
      .populate('exchange', 'skills completedAt')
      .sort({ createdAt: -1 }),
    Exchange.find({ participants: req.user._id, status: 'Completed' })
      .populate('participants', 'name profileImage profession')
      .sort({ completedAt: -1 }),
  ]);

  const reviewedExchangeIds = new Set(given.map((r) => String(r.exchange?._id || r.exchange)));
  const pendingReviewExchanges = eligibleExchanges.filter((ex) => !reviewedExchangeIds.has(String(ex._id)));

  res.json({
    success: true,
    received,
    given,
    pendingReviewExchanges,
  });
});
