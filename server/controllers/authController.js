const crypto = require('crypto');
const User = require('../models/User');
const { signToken } = require('../utils/jwt');
const { sendEmail } = require('../utils/email');
const { uploadImageBuffer } = require('../config/cloudinary');
const { createNotification } = require('../services/notificationService');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  if (typeof user.getProfileCompletion === 'function') {
    obj.profileCompletion = user.getProfileCompletion();
  }
  return obj;
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword, location, profileImage } = req.body;

  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new AppError('Passwords do not match.', 400);
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  let avatarUrl = profileImage || '';
  if (req.file) {
    avatarUrl = await uploadImageBuffer(req.file, 'skillbloom/avatars');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    location: location || '',
    profileImage: avatarUrl,
  });

  await createNotification({
    recipient: user._id,
    type: 'system',
    title: 'Welcome to SkillBloom!',
    message: 'Complete your profile by adding skills you can teach and skills you want to learn.',
    link: '/profile',
  });

  await sendEmail({
    to: user.email,
    subject: 'Welcome to SkillBloom — Let your skills bloom!',
    html: `<h2>Welcome to SkillBloom, ${user.name}!</h2><p>Exchange Skills. Build Connections. Grow Together.</p><p>Start by adding the skills you can teach and what you'd love to learn next.</p>`,
  });

  const token = signToken(user._id, user.role);
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: sanitizeUser(user),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (user.isSuspended) {
    throw new AppError('This account has been suspended. Please contact support.', 403);
  }

  const token = signToken(user._id, user.role);
  res.json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: sanitizeUser(user),
  });
});

exports.logout = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

exports.getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    // Do not leak email existence in production messaging, yet return friendly message
    return res.json({
      success: true,
      message: 'If an account with that email exists, password reset instructions have been sent.',
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save({ validateBeforeSave: false });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/forgot-password?token=${rawToken}`;

  await sendEmail({
    to: user.email,
    subject: 'SkillBloom Password Reset Request',
    html: `<p>Hello ${user.name},</p><p>You requested a password reset. Use the token below or click the link within 1 hour:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>Token: <strong>${rawToken}</strong></p>`,
  });

  const payload = {
    success: true,
    message: 'Password reset instructions have been generated.',
  };

  if (process.env.NODE_ENV !== 'production' && !process.env.SMTP_USER) {
    payload.devResetToken = rawToken;
  }

  res.json(payload);
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, password, confirmPassword } = req.body;

  if (!token) {
    throw new AppError('Reset token is required.', 400);
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new AppError('Passwords do not match.', 400);
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Invalid or expired password reset token.', 400);
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});
