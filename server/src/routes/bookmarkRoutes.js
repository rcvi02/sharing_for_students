import { Router } from 'express';
import * as bookmarkController from '../controllers/bookmarkController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { createFolderSchema, readerProgressSchema } from '../validators/noteValidator.js';

const router = Router();

router.use(authenticate);
router.get('/', bookmarkController.getLibrary);
router.post('/folders', validate(createFolderSchema), bookmarkController.createFolder);
router.delete('/folders/:folderId', bookmarkController.deleteFolder);
router.patch('/:noteId/folder', bookmarkController.moveBookmark);
router.post('/:noteId', bookmarkController.toggle);
router.put('/:noteId/reader', validate(readerProgressSchema), bookmarkController.saveReaderState);

export default router;
