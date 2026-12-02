const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const skillToTeachSchema = new mongoose.Schema(
  {
    skillName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
    description: { type: String, default: '', trim: true },
    availability: { type: String, default: 'Flexible', trim: true },
  },
  { _id: true }
);

const skillToLearnSchema = new mongoose.Schema(
  {
    skillName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    preferredLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Any'],
      default: 'Beginner',
    },
    learningGoals: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const reportSchema = new mongoose.Schema(
  {
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Open', 'Resolved', 'Dismissed'], default: 'Open' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Full name is required'], trim: true, maxlength: 100 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    profileImage: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 800 },
    location: { type: String, default: '', trim: true },
    education: { type: String, default: '', trim: true },
    profession: { type: String, default: '', trim: true },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
    linkedinUrl: { type: String, default: '', trim: true },
    portfolioUrl: { type: String, default: '', trim: true },
    skillsToTeach: [skillToTeachSchema],
    skillsToLearn: [skillToLearnSchema],
    availability: {
      type: [String],
      default: ['Weekends', 'Evenings'],
    },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isVerified: { type: Boolean, default: true },
    isSuspended: { type: Boolean, default: false },
    reports: [reportSchema],
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    completedExchangesCount: { type: Number, default: 0 },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

userSchema.index({ location: 1 });
userSchema.index({ 'skillsToTeach.skillName': 1 });
userSchema.index({ 'skillsToLearn.skillName': 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.getProfileCompletion = function () {
  const checks = [
    Boolean(this.name),
    Boolean(this.location),
    Boolean(this.bio && this.bio.length >= 15),
    Boolean(this.profession),
    Boolean(this.education),
    Boolean(this.profileImage),
    Boolean(this.skillsToTeach && this.skillsToTeach.length > 0),
    Boolean(this.skillsToLearn && this.skillsToLearn.length > 0),
    Boolean(this.availability && this.availability.length > 0),
    Boolean(this.linkedinUrl || this.portfolioUrl),
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
};

module.exports = mongoose.model('User', userSchema);
