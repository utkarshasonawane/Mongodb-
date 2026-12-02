const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  exchange: { type: mongoose.Schema.Types.ObjectId, ref: 'Exchange', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxlength: 1000 },
  isFlagged: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

reviewSchema.index({ exchange: 1, reviewer: 1 }, { unique: true });
reviewSchema.index({ reviewedUser: 1 });

module.exports = mongoose.model('Review', reviewSchema);
