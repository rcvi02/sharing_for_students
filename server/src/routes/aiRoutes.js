import { Router } from 'express';
import * as aiController from '../controllers/aiController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authenticate);
router.post('/summarize', aiController.summarize);
router.post('/doubt', aiController.doubt);
router.post('/generate-mcqs', aiController.generateMcqs);
router.post('/generate-flashcards', aiController.generateFlashcards);
router.post('/study-plan', aiController.studyPlan);
router.post('/doc-chat', aiController.docChat);

export default router;
