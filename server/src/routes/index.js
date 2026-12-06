import { Router } from 'express';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import noteRoutes from './noteRoutes.js';
import bookmarkRoutes from './bookmarkRoutes.js';
import chatRoutes from './chatRoutes.js';
import groupRoutes from './groupRoutes.js';
import doubtRoutes from './doubtRoutes.js';
import quizRoutes from './quizRoutes.js';
import productivityRoutes from './productivityRoutes.js';
import aiRoutes from './aiRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import adminRoutes from './adminRoutes.js';
import uniqueRoutes from './uniqueRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'StudySphere API is healthy',
    data: { timestamp: new Date().toISOString() },
    pagination: null,
  });
});

router.use('/auth', authRoutes);
router.use('/profiles', profileRoutes);
router.use('/notes', noteRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/chat', chatRoutes);
router.use('/groups', groupRoutes);
router.use('/doubts', doubtRoutes);
router.use('/quizzes', quizRoutes);
router.use('/ai', aiRoutes);
router.use('/notifications', notificationRoutes);
router.use('/unique', uniqueRoutes);
router.use('/', productivityRoutes);
router.use('/', adminRoutes);

export default router;
