import { Router } from 'express';
import * as productivityController from '../controllers/productivityController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  createFlashcardDeckSchema,
  createSessionSchema,
  createTaskSchema,
  updateTaskSchema,
} from '../validators/studyValidator.js';

const router = Router();

router.get('/leaderboard', productivityController.leaderboard);

router.use(authenticate);
router.get('/planner/tasks', productivityController.listTasks);
router.post('/planner/tasks', validate(createTaskSchema), productivityController.createTask);
router.patch('/planner/tasks/:id', validate(updateTaskSchema), productivityController.updateTask);
router.delete('/planner/tasks/:id', productivityController.deleteTask);

router.get('/planner/sessions', productivityController.listSessions);
router.post('/planner/sessions', validate(createSessionSchema), productivityController.logSession);

router.get('/flashcards', productivityController.listFlashcards);
router.post('/flashcards', validate(createFlashcardDeckSchema), productivityController.createFlashcardDeck);

export default router;
