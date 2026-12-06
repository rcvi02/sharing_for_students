import { Server } from 'socket.io';
import { corsOptions } from '../config/cors.js';
import { verifyAccessToken } from '../utils/tokenUtils.js';
import * as chatService from '../services/chatService.js';
import logger from '../config/logger.js';

const onlineUsers = new Map();
let ioInstance = null;

export function emitToUser(userId, event, payload) {
  if (ioInstance && userId) {
    ioInstance.to(`user:${userId.toString()}`).emit(event, payload);
  }
}

export function initSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: corsOptions,
  });
  ioInstance = io;

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Unauthorized socket connection'));
    }
    try {
      const decoded = verifyAccessToken(token);
      socket.userId = decoded.sub;
      return next();
    } catch {
      return next(new Error('Invalid socket token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    socket.join(`user:${userId}`);

    const count = (onlineUsers.get(userId) || 0) + 1;
    onlineUsers.set(userId, count);
    io.emit('presence:online', Array.from(onlineUsers.keys()));

    socket.on('conversation:join', (conversationId) => {
      if (conversationId) socket.join(`conversation:${conversationId}`);
    });

    socket.on('conversation:leave', (conversationId) => {
      if (conversationId) socket.leave(`conversation:${conversationId}`);
    });

    socket.on('typing:start', ({ conversationId }) => {
      if (conversationId) {
        socket.to(`conversation:${conversationId}`).emit('typing:update', {
          conversationId,
          userId,
          isTyping: true,
        });
      }
    });

    socket.on('typing:stop', ({ conversationId }) => {
      if (conversationId) {
        socket.to(`conversation:${conversationId}`).emit('typing:update', {
          conversationId,
          userId,
          isTyping: false,
        });
      }
    });

    socket.on('message:send', async ({ conversationId, content, replyToId }) => {
      try {
        const message = await chatService.sendMessage(conversationId, userId, {
          content,
          replyToId,
        });
        io.to(`conversation:${conversationId}`).emit('message:new', message);
        // Also emit to each participant's user room so unread counters update in real time
        const convo = await (await import('../models/Conversation.js')).default
          .findById(conversationId)
          .select('participants');
        if (convo) {
          for (const pid of convo.participants) {
            if (pid.toString() !== userId.toString()) {
              io.to(`user:${pid.toString()}`).emit('message:new', message);
            }
          }
        }
      } catch (error) {
        socket.emit('error:message', { message: error.message });
      }
    });

    socket.on('focus:join', (roomId) => {
      socket.join(`focus:${roomId}`);
      io.to(`focus:${roomId}`).emit('focus:user-joined', { userId });
    });

    socket.on('focus:leave', (roomId) => {
      socket.leave(`focus:${roomId}`);
    });

    socket.on('focus:timer', ({ roomId, running, secondsLeft }) => {
      if (roomId) {
        socket.to(`focus:${roomId}`).emit('focus:timer-sync', { running, secondsLeft, userId });
      }
    });

    socket.on('collab:join', (docId) => {
      if (docId) socket.join(`collab:${docId}`);
    });

    socket.on('collab:leave', (docId) => {
      if (docId) socket.leave(`collab:${docId}`);
    });

    socket.on('collab:edit', ({ docId, content }) => {
      if (docId && typeof content === 'string') {
        socket.to(`collab:${docId}`).emit('collab:sync', { docId, content, userId });
      }
    });

    socket.on('disconnect', () => {
      const nextCount = (onlineUsers.get(userId) || 1) - 1;
      if (nextCount <= 0) {
        onlineUsers.delete(userId);
      } else {
        onlineUsers.set(userId, nextCount);
      }
      io.emit('presence:online', Array.from(onlineUsers.keys()));
      logger.info('Socket disconnected', { userId });
    });
  });

  return io;
}
