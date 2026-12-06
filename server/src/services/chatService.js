import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import { ApiError } from '../utils/ApiError.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { createNotification } from './notificationService.js';
import { emitToUser } from '../sockets/index.js';

export async function listConversations(userId) {
  const convos = await Conversation.find({ participants: userId })
    .populate('participants', 'name role xp')
    .sort({ lastMessageAt: -1 })
    .lean();

  const withUnread = await Promise.all(
    convos.map(async (c) => {
      const unreadCount = await Message.countDocuments({
        conversationId: c._id,
        senderId: { $ne: userId },
        readBy: { $ne: userId },
        deletedFor: { $ne: userId },
        isDeleted: false,
      });
      return { ...c, unreadCount };
    })
  );

  return withUnread;
}

export async function markConversationRead(conversationId, userId) {
  const convo = await Conversation.findById(conversationId);
  if (!convo) throw new ApiError(404, 'Conversation not found');
  if (!convo.participants.some((p) => p.toString() === userId.toString())) {
    throw new ApiError(403, 'Not authorized');
  }

  await Message.updateMany(
    { conversationId, readBy: { $ne: userId } },
    { $addToSet: { readBy: userId } }
  );

  for (const participantId of convo.participants) {
    if (participantId.toString() !== userId.toString()) {
      emitToUser(participantId, 'conversation:read', {
        conversationId: conversationId.toString(),
        readByUserId: userId.toString(),
      });
    }
  }

  return { read: true };
}

export async function createOrGetConversation(userId, { type = 'direct', name = '', participantIds = [] }) {
  const uniqueIds = Array.from(new Set([userId.toString(), ...participantIds.map(String)]));
  if (type === 'direct' && uniqueIds.length === 2) {
    const existing = await Conversation.findOne({
      type: 'direct',
      participants: { $all: uniqueIds, $size: 2 },
    }).populate('participants', 'name role xp');
    if (existing) return existing;
  }

  const convo = await Conversation.create({
    type,
    name: type === 'group' ? name || 'Study Chat' : '',
    participants: uniqueIds,
    createdBy: userId,
  });
  return convo.populate('participants', 'name role xp');
}

export async function getConversationMessages(conversationId, userId, query) {
  const convo = await Conversation.findById(conversationId);
  if (!convo) throw new ApiError(404, 'Conversation not found');
  if (!convo.participants.some((p) => p.toString() === userId.toString())) {
    throw new ApiError(403, 'You are not a participant of this conversation');
  }

  const { page, limit, skip } = getPaginationParams(query);
  const filter = { conversationId, deletedFor: { $ne: userId } };
  if (query.q?.trim()) {
    filter.content = new RegExp(query.q.trim(), 'i');
  }

  const [messages, total] = await Promise.all([
    Message.find(filter)
      .populate('senderId', 'name role')
      .populate('replyToId', 'content senderId')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit),
    Message.countDocuments(filter),
  ]);

  const unreadResult = await Message.updateMany(
    { conversationId, senderId: { $ne: userId }, readBy: { $ne: userId } },
    { $addToSet: { readBy: userId } }
  );

  if (unreadResult.modifiedCount > 0) {
    for (const participantId of convo.participants) {
      if (participantId.toString() !== userId.toString()) {
        emitToUser(participantId, 'conversation:read', {
          conversationId: conversationId.toString(),
          readByUserId: userId.toString(),
        });
      }
    }
  }

  return { messages, pagination: buildPaginationMeta({ page, limit, total }) };
}

export async function sendMessage(conversationId, userId, { content, replyToId = null, attachments = [] }) {
  const convo = await Conversation.findById(conversationId);
  if (!convo) throw new ApiError(404, 'Conversation not found');
  if (!convo.participants.some((p) => p.toString() === userId.toString())) {
    throw new ApiError(403, 'You are not a participant of this conversation');
  }
  if (convo.blockedBy?.length > 0 && convo.type === 'direct') {
    throw new ApiError(403, 'Messaging is blocked in this conversation');
  }

  const message = await Message.create({
    conversationId,
    senderId: userId,
    content,
    replyToId: replyToId || null,
    attachments,
    readBy: [userId],
  });

  convo.lastMessageAt = new Date();
  convo.lastMessagePreview = content.slice(0, 80);
  await convo.save();

  const recipients = convo.participants.filter((p) => p.toString() !== userId.toString());
  await Promise.all(
    recipients.map((recipientId) =>
      createNotification({
        userId: recipientId,
        type: 'chat',
        title: 'New Chat Message',
        message: content.slice(0, 80),
        link: '/chat',
      })
    )
  );

  return message.populate('senderId', 'name role');
}

export async function editMessage(messageId, userId, content) {
  const msg = await Message.findById(messageId);
  if (!msg) throw new ApiError(404, 'Message not found');
  if (msg.senderId.toString() !== userId.toString()) {
    throw new ApiError(403, 'You can only edit your own messages');
  }
  msg.content = content;
  msg.isEdited = true;
  await msg.save();
  return msg;
}

export async function deleteMessage(messageId, userId, scope = 'everyone') {
  const msg = await Message.findById(messageId);
  if (!msg) throw new ApiError(404, 'Message not found');

  const convo = await Conversation.findById(msg.conversationId);
  if (!convo || !convo.participants.some((p) => p.toString() === userId.toString())) {
    throw new ApiError(403, 'Not authorized');
  }

  if (scope === 'me' || msg.senderId.toString() !== userId.toString()) {
    await Message.updateOne({ _id: messageId }, { $addToSet: { deletedFor: userId } });
    return { _id: messageId, deletedForMe: true };
  }

  msg.isDeleted = true;
  msg.content = 'This message was deleted';
  msg.attachments = [];
  await msg.save();

  for (const participantId of convo.participants) {
    emitToUser(participantId, 'message:deleted', {
      conversationId: convo._id.toString(),
      message: msg,
    });
  }

  return msg;
}

export async function clearChatHistory(conversationId, userId) {
  const convo = await Conversation.findById(conversationId);
  if (!convo) throw new ApiError(404, 'Conversation not found');
  if (!convo.participants.some((p) => p.toString() === userId.toString())) {
    throw new ApiError(403, 'You are not a participant of this conversation');
  }

  await Message.updateMany({ conversationId }, { $addToSet: { deletedFor: userId } });
  convo.lastMessagePreview = '';
  await convo.save();
  return { cleared: true };
}

export async function reactToMessage(messageId, userId, emoji) {
  if (!emoji || typeof emoji !== 'string') {
    throw new ApiError(400, 'Emoji is required');
  }
  const msg = await Message.findById(messageId);
  if (!msg || msg.isDeleted) throw new ApiError(404, 'Message not found');

  const convo = await Conversation.findById(msg.conversationId);
  if (!convo || !convo.participants.some((p) => p.toString() === userId.toString())) {
    throw new ApiError(403, 'Not authorized');
  }

  const existingIdx = msg.reactions.findIndex(
    (r) => r.userId.toString() === userId.toString() && r.emoji === emoji
  );
  if (existingIdx >= 0) {
    msg.reactions.splice(existingIdx, 1);
  } else {
    msg.reactions = msg.reactions.filter((r) => r.userId.toString() !== userId.toString());
    msg.reactions.push({ emoji, userId });
  }
  await msg.save();

  for (const participantId of convo.participants) {
    emitToUser(participantId, 'message:reaction', {
      conversationId: convo._id.toString(),
      messageId: msg._id.toString(),
      reactions: msg.reactions,
    });
  }

  return msg;
}

export async function toggleBlockConversation(conversationId, userId) {
  const convo = await Conversation.findById(conversationId);
  if (!convo) throw new ApiError(404, 'Conversation not found');
  const isBlocked = convo.blockedBy.some((id) => id.toString() === userId.toString());
  if (isBlocked) {
    convo.blockedBy = convo.blockedBy.filter((id) => id.toString() !== userId.toString());
  } else {
    convo.blockedBy.push(userId);
  }
  await convo.save();
  return { blocked: !isBlocked };
}
