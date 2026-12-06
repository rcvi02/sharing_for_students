import { Router } from 'express';
import * as doubtController from '../controllers/doubtController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  createAnswerSchema,
  createQuestionSchema,
  voteAnswerSchema,
} from '../validators/communityValidator.js';

const router = Router();

router.get('/', doubtController.list);
router.post('/', authenticate, validate(createQuestionSchema), doubtController.create);
router.get('/:id', doubtController.detail);
router.post('/:id/answers', authenticate, validate(createAnswerSchema), doubtController.addAnswer);
router.post('/:id/answers/:answerId/vote', authenticate, validate(voteAnswerSchema), doubtController.voteAnswer);
router.post('/:id/answers/:answerId/accept', authenticate, doubtController.acceptAnswer);

export default router;
