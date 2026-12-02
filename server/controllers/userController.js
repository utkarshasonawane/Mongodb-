const User = require('../models/User');
const Skill = require('../models/Skill');
const Exchange = require('../models/Exchange');
const Review = require('../models/Review');
const { uploadImageBuffer } = require('../config/cloudinary');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const PUBLIC_USER_PROJECTION = '-password -resetPasswordToken -resetPasswordExpires -reports';

const formatUserProfile = (userDoc) => {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  if (typeof userDoc.getProfileCompletion === 'function') {
    obj.profileCompletion = userDoc.getProfileCompletion();
  }
  return obj;
};

exports.getMyProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: formatUserProfile(req.user),
  });
});

exports.updateMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found.', 404);

  const editableFields = [
    'name',
    'bio',
    'location',
    'education',
    'profession',
    'experienceLevel',
    'linkedinUrl',
    'portfolioUrl',
    'availability',
    'skillsToTeach',
    'skillsToLearn',
    'profileImage',
  ];

  for (const field of editableFields) {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  }

  if (req.file) {
    user.profileImage = await uploadImageBuffer(req.file, 'skillbloom/avatars');
  }

  await user.save();

  // Ensure newly listed teach skills are represented in the Skills catalog
  if (Array.isArray(user.skillsToTeach)) {
    for (const s of user.skillsToTeach) {
      if (s.skillName && s.category) {
        await Skill.updateOne(
          { name: new RegExp(`^${s.skillName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
          {
            $setOnInsert: {
              name: s.skillName.trim(),
              category: s.category.trim(),
              description: s.description || `Learn ${s.skillName.trim()} from peer mentors on SkillBloom.`,
              popularity: 1,
            },
          },
          { upsert: true }
        );
      }
    }
  }

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: formatUserProfile(user),
  });
});

exports.uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please choose an image file to upload.', 400);
  }
  const url = await uploadImageBuffer(req.file, 'skillbloom/avatars');
  req.user.profileImage = url;
  await req.user.save();

  res.json({
    success: true,
    message: 'Profile image uploaded.',
    profileImage: url,
    user: formatUserProfile(req.user),
  });
});

exports.getUsers = asyncHandler(async (req, res) => {
  const { search = '', location = '', category = '', skill = '', level = '', sort = 'rating' } = req.query;

  const query = { isSuspended: false };
  if (req.user) {
    query._id = { $ne: req.user._id };
  }

  const andConditions = [];

  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    andConditions.push({
      $or: [
        { name: regex },
        { profession: regex },
        { bio: regex },
        { location: regex },
        { 'skillsToTeach.skillName': regex },
        { 'skillsToLearn.skillName': regex },
      ],
    });
  }

  if (location.trim()) {
    andConditions.push({ location: new RegExp(location.trim(), 'i') });
  }

  if (category.trim()) {
    const catRegex = new RegExp(category.trim(), 'i');
    andConditions.push({
      $or: [{ 'skillsToTeach.category': catRegex }, { 'skillsToLearn.category': catRegex }],
    });
  }

  if (skill.trim()) {
    const skillRegex = new RegExp(skill.trim(), 'i');
    andConditions.push({ 'skillsToTeach.skillName': skillRegex });
  }

  if (level.trim()) {
    andConditions.push({
      $or: [{ experienceLevel: level.trim() }, { 'skillsToTeach.experienceLevel': level.trim() }],
    });
  }

  if (andConditions.length > 0) {
    query.$and = andConditions;
  }

  let sortObj = { ratingAverage: -1, completedExchangesCount: -1, createdAt: -1 };
  if (sort === 'newest') sortObj = { createdAt: -1 };
  if (sort === 'exchanges') sortObj = { completedExchangesCount: -1, ratingAverage: -1 };

  const users = await User.find(query).select(PUBLIC_USER_PROJECTION).sort(sortObj).limit(60);

  res.json({
    success: true,
    count: users.length,
    users,
  });
});

exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(PUBLIC_USER_PROJECTION);
  if (!user || user.isSuspended) {
    throw new AppError('Member profile not found.', 404);
  }

  const reviews = await Review.find({ reviewedUser: user._id, isFlagged: false })
    .populate('reviewer', 'name profileImage profession location')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    user: formatUserProfile(user),
    reviews,
  });
});

exports.reportUser = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  if (!reason || !reason.trim()) {
    throw new AppError('Please provide a reason for reporting this user.', 400);
  }
  if (String(req.params.id) === String(req.user._id)) {
    throw new AppError('You cannot report your own profile.', 400);
  }

  const target = await User.findById(req.params.id);
  if (!target) throw new AppError('User not found.', 404);

  target.reports.push({
    reportedBy: req.user._id,
    reason: reason.trim(),
  });
  await target.save();

  res.json({
    success: true,
    message: 'Report submitted to the SkillBloom moderation team.',
  });
});

exports.getPublicHomeData = asyncHandler(async (req, res) => {
  const [memberCount, skillCount, completedExchanges, ratingAgg, featuredMembers, popularSkills, testimonials] =
    await Promise.all([
      User.countDocuments({ isSuspended: false }),
      Skill.countDocuments(),
      Exchange.countDocuments({ status: 'Completed' }),
      Review.aggregate([
        { $match: { isFlagged: false } },
        { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
      User.find({ isSuspended: false, 'skillsToTeach.0': { $exists: true } })
        .select(PUBLIC_USER_PROJECTION)
        .sort({ ratingAverage: -1, completedExchangesCount: -1 })
        .limit(6),
      Skill.find().sort({ isFeatured: -1, popularity: -1 }).limit(10),
      Review.find({ isFlagged: false, rating: { $gte: 4 } })
        .populate('reviewer', 'name profileImage profession location')
        .populate('reviewedUser', 'name')
        .sort({ createdAt: -1 })
        .limit(3),
    ]);

  const avgRating = ratingAgg[0]?.avgRating ? Number(ratingAgg[0].avgRating.toFixed(1)) : 4.9;

  res.json({
    success: true,
    stats: {
      registeredMembers: memberCount,
      skillsAvailable: skillCount,
      successfulExchanges: completedExchanges,
      averageRating: avgRating,
    },
    featuredMembers,
    popularSkills,
    testimonials,
  });
});
