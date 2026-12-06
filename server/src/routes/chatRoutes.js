import { Router } from 'express';
import * as chatController from '../controllers/chatController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { uploadNoteFile } from '../middlewares/uploadMiddleware.js';
import { createConversationSchema, sendMessageSchema } from '../validators/communityValidator.js';

const router = Router();

router.use(authenticate);
router.get('/conversations', chatController.listConversations);
router.post('/conversations', validate(createConversationSchema), chatController.createConversation);
router.get('/conversations/:id/messages', chatController.listMessages);
router.delete('/conversations/:id/messages', chatController.clearHistory);
router.post('/conversations/:id/messages', validate(sendMessageSchema), chatController.sendMessage);
router.post('/conversations/:id/upload', uploadNoteFile.single('file'), chatController.uploadAttachment);
router.post('/conversations/:id/read', chatController.markRead);
router.post('/conversations/:id/block', chatController.toggleBlock);
router.patch('/messages/:id', validate(sendMessageSchema), chatController.editMessage);
router.post('/messages/:id/react', chatController.reactMessage);
router.delete('/messages/:id', chatController.deleteMessage);

export default router;
