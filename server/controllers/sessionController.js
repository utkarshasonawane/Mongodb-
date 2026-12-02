const Session = require('../models/Session');
const Exchange = require('../models/Exchange');
const { createNotification } = require('../services/notificationService');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

exports.createSession = asyncHandler(async (req, res) => {
  const { exchangeId, title, date, startTime, duration = 60, meetingLink = '', notes = '' } = req.body;

  const exchange = await Exchange.findById(exchangeId);
  if (!exchange) throw new AppError('Exchange not found.', 404);

  const isParticipant = exchange.participants.some((p) => String(p) === String(req.user._id));
  if (!isParticipant) {
    throw new AppError('You are not a participant of this exchange.', 403);
  }

  const generatedLink =
    meetingLink.trim() || `https://meet.jit.si/skillbloom-${String(exchange._id).slice(-8)}-${Date.now().toString().slice(-4)}`;

  const session = await Session.create({
    exchange: exchange._id,
    organizer: req.user._id,
    participants: exchange.participants,
    title: title.trim(),
    date: new Date(date),
    startTime: startTime.trim(),
    duration: Number(duration),
    meetingLink: generatedLink,
    notes: notes.trim(),
  });

  const partnerId = exchange.participants.find((p) => String(p) !== String(req.user._id));
  if (partnerId) {
    await createNotification({
      recipient: partnerId,
      type: 'session_scheduled',
      title: 'New Session Scheduled',
      message: `${req.user.name} scheduled "${title.trim()}" on ${new Date(date).toLocaleDateString()} at ${startTime}.`,
      link: '/sessions',
    });
  }

  const populated = await Session.findById(session._id)
    .populate('participants', 'name profileImage')
    .populate('organizer', 'name profileImage')
    .populate('exchange');

  res.status(201).json({
    success: true,
    message: 'Session scheduled successfully.',
    session: populated,
  });
});

exports.getSessions = asyncHandler(async (req, res) => {
  const { status, exchangeId } = req.query;
  const query = { participants: req.user._id };
  if (status) query.status = status;
  if (exchangeId) query.exchange = exchangeId;

  const sessions = await Session.find(query)
    .populate('participants', 'name profileImage profession')
    .populate('organizer', 'name profileImage')
    .populate('exchange', 'skills status')
    .sort({ date: 1, startTime: 1 });

  res.json({ success: true, sessions });
});

exports.updateSession = asyncHandler(async (req, res) => {
  const sessionDoc = await Session.findById(req.params.id);
  if (!sessionDoc) throw new AppError('Session not found.', 404);

  const isParticipant = sessionDoc.participants.some((p) => String(p) === String(req.user._id));
  if (!isParticipant) {
    throw new AppError('You do not have permission to update this session.', 403);
  }

  const allowed = ['title', 'date', 'startTime', 'duration', 'meetingLink', 'notes', 'status'];
  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      sessionDoc[field] = field === 'date' ? new Date(req.body[field]) : req.body[field];
    }
  }

  await sessionDoc.save();

  const partnerId = sessionDoc.participants.find((p) => String(p) !== String(req.user._id));
  if (partnerId) {
    await createNotification({
      recipient: partnerId,
      type: 'session_updated',
      title: `Session ${sessionDoc.status === 'Cancelled' ? 'Cancelled' : 'Updated'}`,
      message: `${req.user.name} updated "${sessionDoc.title}" (${sessionDoc.status}).`,
      link: '/sessions',
    });
  }

  const populated = await Session.findById(sessionDoc._id)
    .populate('participants', 'name profileImage profession')
    .populate('organizer', 'name profileImage')
    .populate('exchange', 'skills status');

  res.json({
    success: true,
    message: 'Session updated successfully.',
    session: populated,
  });
});

exports.deleteSession = asyncHandler(async (req, res) => {
  const sessionDoc = await Session.findById(req.params.id);
  if (!sessionDoc) throw new AppError('Session not found.', 404);

  const isParticipant = sessionDoc.participants.some((p) => String(p) === String(req.user._id));
  if (!isParticipant) {
    throw new AppError('You do not have permission to cancel this session.', 403);
  }

  sessionDoc.status = 'Cancelled';
  await sessionDoc.save();

  res.json({
    success: true,
    message: 'Session cancelled.',
    session: sessionDoc,
  });
});
