const User = require('../models/User');
const { findMatchesForUser, evaluateMatch } = require('../services/matchingService');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const PUBLIC_FIELDS = '-password -resetPasswordToken -resetPasswordExpires -reports';

exports.getMatches = asyncHandler(async (req, res) => {
  const { type = 'all', category = '', location = '', search = '' } = req.query;

  const currentUser = await User.findById(req.user._id).select(PUBLIC_FIELDS);
  if (!currentUser) throw new AppError('User not found.', 404);

  const candidates = await User.find({
    _id: { $ne: currentUser._id },
    isSuspended: false,
  }).select(PUBLIC_FIELDS);

  let matches = findMatchesForUser(currentUser, candidates, {
    includeOneWay: type !== 'mutual',
    category,
    location,
  });

  if (type === 'one-way') {
    matches = matches.filter((m) => m.matchType === 'one-way');
  }

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    matches = matches.filter(
      (m) =>
        m.user.name.toLowerCase().includes(q) ||
        (m.user.location || '').toLowerCase().includes(q) ||
        (m.user.skillsToTeach || []).some((s) => s.skillName.toLowerCase().includes(q)) ||
        (m.user.skillsToLearn || []).some((s) => s.skillName.toLowerCase().includes(q))
    );
  }

  const mutualCount = matches.filter((m) => m.matchType === 'mutual').length;
  const oneWayCount = matches.filter((m) => m.matchType === 'one-way').length;

  res.json({
    success: true,
    summary: {
      total: matches.length,
      mutualCount,
      oneWayCount,
      needsProfileSetup:
        (currentUser.skillsToTeach || []).length === 0 || (currentUser.skillsToLearn || []).length === 0,
    },
    matches,
  });
});

exports.getMatchWithUser = asyncHandler(async (req, res) => {
  const currentUser = await User.findById(req.user._id).select(PUBLIC_FIELDS);
  const candidate = await User.findById(req.params.userId).select(PUBLIC_FIELDS);

  if (!candidate || candidate.isSuspended) {
    throw new AppError('Member not found.', 404);
  }

  const evaluation = evaluateMatch(currentUser, candidate);
  res.json({
    success: true,
    match: evaluation,
  });
});
