const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { protect } = require('../middleware/auth.middleware');
const { emitToConversation, emitToUser } = require('../utils/socket');

// ── Inline schemas (no separate model file for simplicity) ───────────────────
const messageSchema = new mongoose.Schema({
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
  sender:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content:      { type: String, required: true, maxlength: 5000 },
  attachments:  [{ url: String, name: String, type: String }],
  readBy:       [{ user: mongoose.Schema.Types.ObjectId, readAt: Date }],
  isDeleted:    { type: Boolean, default: false },
}, { timestamps: true });

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  relatedProduct: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  relatedOrder:   { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  relatedRFQ:     { type: mongoose.Schema.Types.ObjectId, ref: 'RFQ' },
  lastMessage:    { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  lastMessageAt:  { type: Date, default: Date.now },
  unreadCount:    { type: Map, of: Number, default: {} },
  isArchived:     { type: Boolean, default: false },
}, { timestamps: true });

const Message      = mongoose.models.Message      || mongoose.model('Message', messageSchema);
const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);

router.use(protect);

// ── GET /api/v1/messages/conversations ───────────────────────────────────────
router.get('/conversations', asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const filter = { participants: req.user._id, isArchived: false };
  const total  = await Conversation.countDocuments(filter);
  const convs  = await Conversation.find(filter)
    .sort({ lastMessageAt: -1 })
    .skip((page - 1) * limit)
    .limit(+limit)
    .populate('participants', 'profile.displayName profile.company profile.avatar role')
    .populate('lastMessage', 'content createdAt sender')
    .populate('relatedProduct', 'title.en media.images slug');

  return sendPaginated(res, convs, total, page, limit);
}));

// ── POST /api/v1/messages/conversations ── start or get conversation ──────────
router.post('/conversations', asyncHandler(async (req, res) => {
  const { recipientId, productId, orderId, rfqId } = req.body;
  if (!recipientId) return sendError(res, 400, 'recipientId required.');

  // Find existing conversation between these two users
  let conv = await Conversation.findOne({
    participants: { $all: [req.user._id, recipientId], $size: 2 },
    ...(productId && { relatedProduct: productId }),
  });

  if (!conv) {
    conv = await Conversation.create({
      participants:   [req.user._id, recipientId],
      relatedProduct: productId,
      relatedOrder:   orderId,
      relatedRFQ:     rfqId,
      unreadCount:    { [recipientId]: 0, [req.user._id]: 0 },
    });
  }

  await conv.populate('participants', 'profile.displayName profile.company profile.avatar role');
  return sendSuccess(res, 201, 'Conversation.', { conversation: conv });
}));

// ── GET /api/v1/messages/conversations/:convId ────────────────────────────────
router.get('/conversations/:convId', asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const conv = await Conversation.findById(req.params.convId)
    .populate('participants', 'profile role');

  if (!conv) return sendError(res, 404, 'Conversation not found.');
  const isMember = conv.participants.some(p => p._id.equals(req.user._id));
  if (!isMember) return sendError(res, 403, 'Access denied.');

  const total = await Message.countDocuments({ conversation: req.params.convId, isDeleted: false });
  const msgs  = await Message.find({ conversation: req.params.convId, isDeleted: false })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(+limit)
    .populate('sender', 'profile.displayName profile.avatar role');

  // Mark as read
  await Message.updateMany(
    { conversation: req.params.convId, 'readBy.user': { $ne: req.user._id } },
    { $push: { readBy: { user: req.user._id, readAt: new Date() } } }
  );
  // Reset unread count
  await Conversation.findByIdAndUpdate(req.params.convId, {
    $set: { [`unreadCount.${req.user._id}`]: 0 }
  });

  return sendPaginated(res, msgs.reverse(), total, page, limit);
}));

// ── POST /api/v1/messages/conversations/:convId — send message ─────────────────
router.post('/conversations/:convId', asyncHandler(async (req, res) => {
  const { content, attachments } = req.body;
  if (!content?.trim() && !attachments?.length) return sendError(res, 400, 'Message content required.');

  const conv = await Conversation.findById(req.params.convId);
  if (!conv) return sendError(res, 404, 'Conversation not found.');
  const isMember = conv.participants.some(p => p.equals(req.user._id));
  if (!isMember) return sendError(res, 403, 'Access denied.');

  const msg = await Message.create({
    conversation: conv._id,
    sender:       req.user._id,
    content:      content?.trim(),
    attachments:  attachments || [],
    readBy:       [{ user: req.user._id, readAt: new Date() }],
  });

  // Update conversation
  conv.lastMessage   = msg._id;
  conv.lastMessageAt = new Date();
  conv.participants.forEach(pid => {
    if (!pid.equals(req.user._id)) {
      conv.unreadCount.set(pid.toString(), (conv.unreadCount.get(pid.toString()) || 0) + 1);
    }
  });
  await conv.save();

  await msg.populate('sender', 'profile.displayName profile.avatar role');

  // Real-time emit
  emitToConversation(conv._id.toString(), 'new_message', msg);
  // Notify offline participants
  conv.participants.forEach(pid => {
    if (!pid.equals(req.user._id)) {
      emitToUser(pid.toString(), 'message_notification', {
        conversationId: conv._id,
        sender: req.user.profile?.displayName,
        preview: content?.slice(0, 60),
      });
    }
  });

  return sendSuccess(res, 201, 'Message sent.', { message: msg });
}));

module.exports = router;
