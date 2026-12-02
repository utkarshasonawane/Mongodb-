const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  exchange: { type: mongoose.Schema.Types.ObjectId, ref: 'Exchange', required: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  title: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true, trim: true },
  duration: { type: Number, required: true, min: 15, max: 480, default: 60 },
  meetingLink: { type: String, default: '', trim: true },
  notes: { type: String, default: '', trim: true, maxlength: 1000 },
  status: {
    type: String,
    enum: ['Scheduled', 'Completed', 'Cancelled'],
    default: 'Scheduled',
  },
  createdAt: { type: Date, default: Date.now },
});

sessionSchema.index({ participants: 1, date: 1 });
sessionSchema.index({ exchange: 1 });

module.exports = mongoose.model('Session', sessionSchema);
