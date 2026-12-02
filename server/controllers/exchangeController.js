const ExchangeRequest = require('../models/ExchangeRequest');
const Exchange = require('../models/Exchange');
const User = require('../models/User');
const Message = require('../models/Message');
const Session = require('../models/Session');
const Review = require('../models/Review');
const { createNotification } = require('../services/notificationService');
const { sendEmail } = require('../utils/email');
const { runWithTransaction } = require('../utils/transaction');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

exports.createRequest = asyncHandler(async (req, res) => {
  const { receiverId, skillOffered, skillRequested, message = '' } = req.body;

  if (String(receiverId) === String(req.user._id)) {
    throw new AppError('You cannot send an exchange request to yourself.', 400);
  }

  const receiver = await User.findById(receiverId);
  if (!receiver || receiver.isSuspended) {
    throw new AppError('Target member was not found.', 404);
  }

  // Prevent duplicate pending requests for the same users and skills
  const duplicate = await ExchangeRequest.findOne({
    sender: req.user._id,
    receiver: receiverId,
    skillOffered: new RegExp(`^${skillOffered.trim()}$`, 'i'),
    skillRequested: new RegExp(`^${skillRequested.trim()}$`, 'i'),
    status: 'Pending',
  });

  if (duplicate) {
    throw new AppError('You already have a pending request with this member for these skills.', 409);
  }

  const request = await ExchangeRequest.create({
    sender: req.user._id,
    receiver: receiverId,
    skillOffered: skillOffered.trim(),
    skillRequested: skillRequested.trim(),
    message: message.trim(),
  });

  await createNotification({
    recipient: receiverId,
    type: 'request_received',
    title: 'New Skill Exchange Request',
    message: `${req.user.name} wants to learn ${skillRequested.trim()} and offers ${skillOffered.trim()}.`,
    link: '/exchanges',
  });

  await sendEmail({
    to: receiver.email,
    subject: `New SkillBloom Exchange Request from ${req.user.name}`,
    html: `<p>Hi ${receiver.name},</p><p><strong>${req.user.name}</strong> sent you a skill exchange request:</p><ul><li>Offers to teach: ${skillOffered}</li><li>Wants to learn: ${skillRequested}</li></ul><p>Log in to SkillBloom to accept or respond.</p>`,
  });

  const populated = await ExchangeRequest.findById(request._id)
    .populate('sender', 'name profileImage location profession ratingAverage')
    .populate('receiver', 'name profileImage location profession ratingAverage');

  res.status(201).json({
    success: true,
    message: 'Exchange request sent successfully.',
    request: populated,
  });
});

exports.getReceivedRequests = asyncHandler(async (req, res) => {
  const requests = await ExchangeRequest.find({ receiver: req.user._id })
    .populate('sender', 'name profileImage location profession ratingAverage skillsToTeach skillsToLearn')
    .sort({ createdAt: -1 });

  res.json({ success: true, requests });
});

exports.getSentRequests = asyncHandler(async (req, res) => {
  const requests = await ExchangeRequest.find({ sender: req.user._id })
    .populate('receiver', 'name profileImage location profession ratingAverage skillsToTeach skillsToLearn')
    .sort({ createdAt: -1 });

  res.json({ success: true, requests });
});

exports.acceptRequest = asyncHandler(async (req, res) => {
  const result = await runWithTransaction(async (session) => {
    const query = ExchangeRequest.findById(req.params.id).populate('sender', 'name email');
    const requestDoc = session ? await query.session(session) : await query;

    if (!requestDoc) throw new AppError('Exchange request not found.', 404);
    if (String(requestDoc.receiver) !== String(req.user._id)) {
      throw new AppError('Only the recipient can accept this request.', 403);
    }
    if (requestDoc.status !== 'Pending') {
      throw new AppError(`Cannot accept a request with status "${requestDoc.status}".`, 400);
    }

    requestDoc.status = 'Accepted';
    await requestDoc.save(session ? { session } : {});

    const exchangePayload = {
      request: requestDoc._id,
      participants: [requestDoc.sender._id, requestDoc.receiver],
      skills: [
        {
          user: requestDoc.sender._id,
          teaching: requestDoc.skillOffered,
          learning: requestDoc.skillRequested,
        },
        {
          user: requestDoc.receiver,
          teaching: requestDoc.skillRequested,
          learning: requestDoc.skillOffered,
        },
      ],
      status: 'Active',
      startedAt: new Date(),
    };

    let exchange;
    if (session) {
      const created = await Exchange.create([exchangePayload], { session });
      exchange = created[0];
    } else {
      exchange = await Exchange.create(exchangePayload);
    }

    await createNotification(
      {
        recipient: requestDoc.sender._id,
        type: 'request_accepted',
        title: 'Exchange Request Accepted!',
        message: `${req.user.name} accepted your request (${requestDoc.skillOffered} ↔ ${requestDoc.skillRequested}).`,
        link: '/messages',
      },
      session
    );

    return { requestDoc, exchange };
  });

  await sendEmail({
    to: result.requestDoc.sender.email,
    subject: `${req.user.name} accepted your SkillBloom exchange request!`,
    html: `<p>Great news! <strong>${req.user.name}</strong> accepted your skill exchange request. Open SkillBloom Messages to start chatting and schedule your first session.</p>`,
  });

  res.json({
    success: true,
    message: 'Exchange request accepted and active exchange created.',
    request: result.requestDoc,
    exchange: result.exchange,
  });
});

exports.rejectRequest = asyncHandler(async (req, res) => {
  const requestDoc = await ExchangeRequest.findById(req.params.id);
  if (!requestDoc) throw new AppError('Exchange request not found.', 404);

  if (String(requestDoc.receiver) !== String(req.user._id)) {
    throw new AppError('Only the recipient can reject this request.', 403);
  }
  if (requestDoc.status !== 'Pending') {
    throw new AppError(`Cannot reject a request with status "${requestDoc.status}".`, 400);
  }

  requestDoc.status = 'Rejected';
  await requestDoc.save();

  await createNotification({
    recipient: requestDoc.sender,
    type: 'request_rejected',
    title: 'Exchange Request Declined',
    message: `${req.user.name} declined your exchange request for ${requestDoc.skillRequested}.`,
    link: '/matches',
  });

  res.json({
    success: true,
    message: 'Exchange request rejected.',
    request: requestDoc,
  });
});

exports.cancelRequest = asyncHandler(async (req, res) => {
  const requestDoc = await ExchangeRequest.findById(req.params.id);
  if (!requestDoc) throw new AppError('Exchange request not found.', 404);

  if (String(requestDoc.sender) !== String(req.user._id)) {
    throw new AppError('Only the sender can cancel this request.', 403);
  }
  if (requestDoc.status !== 'Pending') {
    throw new AppError(`Cannot cancel a request with status "${requestDoc.status}".`, 400);
  }

  requestDoc.status = 'Cancelled';
  await requestDoc.save();

  res.json({
    success: true,
    message: 'Exchange request cancelled.',
    request: requestDoc,
  });
});

exports.getExchanges = asyncHandler(async (req, res) => {
  const exchanges = await Exchange.find({ participants: req.user._id })
    .populate('participants', 'name profileImage location profession ratingAverage')
    .sort({ startedAt: -1 });

  const enriched = await Promise.all(
    exchanges.map(async (ex) => {
      const [lastMessage, unreadCount, upcomingSession, myReview] = await Promise.all([
        Message.findOne({ exchange: ex._id }).sort({ createdAt: -1 }),
        Message.countDocuments({ exchange: ex._id, receiver: req.user._id, isRead: false }),
        Session.findOne({ exchange: ex._id, status: 'Scheduled' }).sort({ date: 1 }),
        Review.findOne({ exchange: ex._id, reviewer: req.user._id }),
      ]);
      return {
        ...ex.toObject(),
        lastMessage,
        unreadCount,
        upcomingSession,
        hasReviewed: Boolean(myReview),
      };
    })
  );

  res.json({
    success: true,
    exchanges: enriched,
  });
});

exports.getExchangeById = asyncHandler(async (req, res) => {
  const exchange = await Exchange.findById(req.params.id).populate(
    'participants',
    'name profileImage location profession ratingAverage skillsToTeach skillsToLearn'
  );
  if (!exchange) throw new AppError('Exchange not found.', 404);

  const isParticipant = exchange.participants.some((p) => String(p._id) === String(req.user._id));
  if (!isParticipant && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to view this exchange.', 403);
  }

  const [sessions, reviews] = await Promise.all([
    Session.find({ exchange: exchange._id }).sort({ date: 1 }),
    Review.find({ exchange: exchange._id }).populate('reviewer', 'name profileImage'),
  ]);

  res.json({
    success: true,
    exchange,
    sessions,
    reviews,
  });
});

exports.completeExchange = asyncHandler(async (req, res) => {
  const updatedExchange = await runWithTransaction(async (session) => {
    const query = Exchange.findById(req.params.id);
    const exchange = session ? await query.session(session) : await query;

    if (!exchange) throw new AppError('Exchange not found.', 404);

    const isParticipant = exchange.participants.some((p) => String(p) === String(req.user._id));
    if (!isParticipant) {
      throw new AppError('Only exchange participants can mark this exchange as completed.', 403);
    }

    if (exchange.status === 'Completed') {
      throw new AppError('This exchange is already marked as completed.', 400);
    }

    exchange.status = 'Completed';
    exchange.completedAt = new Date();
    await exchange.save(session ? { session } : {});

    if (exchange.request) {
      await ExchangeRequest.updateOne(
        { _id: exchange.request },
        { status: 'Completed' },
        session ? { session } : {}
      );
    }

    await User.updateMany(
      { _id: { $in: exchange.participants } },
      { $inc: { completedExchangesCount: 1 } },
      session ? { session } : {}
    );

    const otherUserId = exchange.participants.find((p) => String(p) !== String(req.user._id));
    if (otherUserId) {
      await createNotification(
        {
          recipient: otherUserId,
          type: 'exchange_completed',
          title: 'Skill Exchange Completed!',
          message: `${req.user.name} marked your skill exchange as completed. Leave a review to share your experience!`,
          link: '/reviews',
        },
        session
      );
    }

    return exchange;
  });

  res.json({
    success: true,
    message: 'Exchange marked as completed! You can now leave a review.',
    exchange: updatedExchange,
  });
});
