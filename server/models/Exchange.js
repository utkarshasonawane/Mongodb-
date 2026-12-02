const mongoose = require('mongoose');

const exchangeSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'ExchangeRequest' },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  skills: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      teaching: { type: String, required: true, trim: true },
      learning: { type: String, required: true, trim: true },
    },
  ],
  status: {
    type: String,
    enum: ['Active', 'Completed', 'Cancelled'],
    default: 'Active',
  },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
});

exchangeSchema.index({ participants: 1, status: 1 });

module.exports = mongoose.model('Exchange', exchangeSchema);
