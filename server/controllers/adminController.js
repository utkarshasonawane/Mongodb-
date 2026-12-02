const mongoose = require('mongoose');
const User = require('../models/User');
const Skill = require('../models/Skill');
const ExchangeRequest = require('../models/ExchangeRequest');
const Exchange = require('../models/Exchange');
const Review = require('../models/Review');
const Session = require('../models/Session');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const buildAnalyticsData = async () => {
  const [
    totalUsers,
    totalSkills,
    totalRequests,
    activeExchanges,
    completedExchanges,
    totalSessions,
    userTrends,
    popularSkills,
    exchangesByStatus,
    monthlyActivity,
  ] = await Promise.all([
    User.countDocuments(),
    Skill.countDocuments(),
    ExchangeRequest.countDocuments(),
    Exchange.countDocuments({ status: 'Active' }),
    Exchange.countDocuments({ status: 'Completed' }),
    Session.countDocuments(),
    User.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    Skill.find().sort({ popularity: -1 }).limit(8).select('name category popularity'),
    Exchange.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    ExchangeRequest.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          requests: { $sum: 1 },
          accepted: { $sum: { $cond: [{ $in: ['$status', ['Accepted', 'Completed']] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
  ]);

  const reportedUsersCount = await User.countDocuments({ 'reports.0': { $exists: true } });

  return {
    summary: {
      totalUsers,
      totalSkills,
      totalRequests,
      activeExchanges,
      completedExchanges,
      totalSessions,
      reportedUsersCount,
    },
    charts: {
      userRegistrationTrends: userTrends.map((t) => ({ label: t._id, value: t.count })),
      mostPopularSkills: popularSkills.map((s) => ({ label: s.name, value: s.popularity, category: s.category })),
      successfulExchanges: exchangesByStatus.map((e) => ({ label: e._id, value: e.count })),
      monthlyPlatformActivity: monthlyActivity.map((m) => ({
        label: m._id,
        requests: m.requests,
        accepted: m.accepted,
      })),
    },
  };
};

exports.getAdminDashboard = asyncHandler(async (req, res) => {
  const analytics = await buildAnalyticsData();
  const [recentReviews, reportedUsers] = await Promise.all([
    Review.find()
      .populate('reviewer', 'name email')
      .populate('reviewedUser', 'name email')
      .sort({ createdAt: -1 })
      .limit(20),
    User.find({ 'reports.0': { $exists: true } })
      .select('name email location role isSuspended reports createdAt')
      .populate('reports.reportedBy', 'name email'),
  ]);

  res.json({
    success: true,
    ...analytics,
    recentReviews,
    reportedUsers,
  });
});

exports.getAdminAnalytics = asyncHandler(async (req, res) => {
  const analytics = await buildAnalyticsData();
  res.json({ success: true, ...analytics });
});

exports.getAdminUsers = asyncHandler(async (req, res) => {
  const { search = '', role = '', status = '' } = req.query;
  const query = {};
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { email: regex }, { location: regex }];
  }
  if (role) query.role = role;
  if (status === 'suspended') query.isSuspended = true;
  if (status === 'active') query.isSuspended = false;

  const users = await User.find(query)
    .select('-password -resetPasswordToken -resetPasswordExpires')
    .sort({ createdAt: -1 });

  res.json({ success: true, users });
});

exports.updateUserAdminStatus = asyncHandler(async (req, res) => {
  const { isSuspended, isVerified, role } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found.', 404);

  if (String(user._id) === String(req.user._id) && isSuspended === true) {
    throw new AppError('Admins cannot suspend their own account.', 400);
  }

  if (isSuspended !== undefined) user.isSuspended = Boolean(isSuspended);
  if (isVerified !== undefined) user.isVerified = Boolean(isVerified);
  if (role && ['user', 'admin'].includes(role)) user.role = role;

  await user.save();
  res.json({ success: true, message: 'User status updated.', user });
});

exports.resolveUserReport = asyncHandler(async (req, res) => {
  const { status = 'Resolved' } = req.body;
  const user = await User.findById(req.params.userId);
  if (!user) throw new AppError('User not found.', 404);

  const report = user.reports.id(req.params.reportId);
  if (!report) throw new AppError('Report not found.', 404);

  report.status = status;
  await user.save();

  res.json({ success: true, message: `Report marked as ${status}.` });
});

exports.moderateReview = asyncHandler(async (req, res) => {
  const { isFlagged } = req.body;
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found.', 404);

  review.isFlagged = Boolean(isFlagged);
  await review.save();

  // Recalculate ratingAverage on reviewedUser
  const agg = await Review.aggregate([
    { $match: { reviewedUser: new mongoose.Types.ObjectId(review.reviewedUser), isFlagged: false } },
    { $group: { _id: '$reviewedUser', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  await User.updateOne(
    { _id: review.reviewedUser },
    {
      ratingAverage: agg[0]?.avg ? Number(agg[0].avg.toFixed(2)) : 0,
      ratingCount: agg[0]?.count || 0,
    }
  );

  res.json({ success: true, message: 'Review moderation status updated.', review });
});

exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new AppError('Review not found.', 404);

  const agg = await Review.aggregate([
    { $match: { reviewedUser: new mongoose.Types.ObjectId(review.reviewedUser), isFlagged: false } },
    { $group: { _id: '$reviewedUser', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  await User.updateOne(
    { _id: review.reviewedUser },
    {
      ratingAverage: agg[0]?.avg ? Number(agg[0].avg.toFixed(2)) : 0,
      ratingCount: agg[0]?.count || 0,
    }
  );

  res.json({ success: true, message: 'Review deleted.' });
});
