import { Router } from 'express';
import * as noteController from '../controllers/noteController.js';
import { authenticate, optionalAuthenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { uploadNoteFile } from '../middlewares/uploadMiddleware.js';
import {
  commentNoteSchema,
  createNoteSchema,
  rateNoteSchema,
  updateNoteSchema,
} from '../validators/noteValidator.js';

const router = Router();

router.get('/', noteController.list);
router.get('/facets', noteController.facets);
router.get('/suggestions', noteController.suggestions);
router.get('/recommendations', authenticate, noteController.recommendations);
router.get('/mine', authenticate, noteController.mine);
router.post('/', authenticate, uploadNoteFile.single('file'), validate(createNoteSchema), noteController.create);
router.get('/:id', optionalAuthenticate, noteController.getOne);
router.put('/:id', authenticate, uploadNoteFile.single('file'), validate(updateNoteSchema), noteController.update);
router.delete('/:id', authenticate, noteController.remove);
router.get('/:id/download', optionalAuthenticate, noteController.download);
router.post('/:id/rate', authenticate, validate(rateNoteSchema), noteController.rate);
router.get('/:id/comments', noteController.listComments);
router.post('/:id/comments', authenticate, validate(commentNoteSchema), noteController.addComment);

export default router;
