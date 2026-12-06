import { Router } from 'express';
import * as profileController from '../controllers/profileController.js';
import { authenticate, optionalAuthenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { uploadNoteFile } from '../middlewares/uploadMiddleware.js';
import { updateProfileSchema } from '../validators/profileValidator.js';

const router = Router();

router.get('/me', authenticate, profileController.getMe);
router.put('/me', authenticate, validate(updateProfileSchema), profileController.updateMe);
router.post('/me/avatar', authenticate, uploadNoteFile.single('file'), profileController.uploadAvatar);
router.post('/me/cover', authenticate, uploadNoteFile.single('file'), profileController.uploadCover);
router.get('/match', authenticate, profileController.studyMatch);
router.get('/:userId', optionalAuthenticate, profileController.getPublic);
router.post('/:userId/follow', authenticate, profileController.toggleFollow);

export default router;
