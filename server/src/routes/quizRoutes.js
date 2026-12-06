import { Router } from 'express';
import * as quizController from '../controllers/quizController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { createQuizSchema, submitQuizAttemptSchema } from '../validators/studyValidator.js';

const router = Router();

router.get('/', quizController.list);
router.get('/attempts/me', authenticate, quizController.myAnalytics);
router.post('/', authenticate, validate(createQuizSchema), quizController.create);
router.get('/:id', authenticate, quizController.getForAttempt);
router.post('/:id/attempt', authenticate, validate(submitQuizAttemptSchema), quizController.submitAttempt);

export default router;
