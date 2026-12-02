const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillOffered: { type: String, required: true, trim: true },
  skillRequested: { type: String, required: true, trim: true },
  message: { type: String, default: '', trim: true, maxlength: 1000 },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected', 'Cancelled', 'Completed'],
    default: 'Pending',
  },
  createdAt: { type: Date, default: Date.now },
});

exchangeRequestSchema.index({ status: 1 });
exchangeRequestSchema.index({ sender: 1, receiver: 1, status: 1 });

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
