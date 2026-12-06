import { Router } from 'express';
import * as uniqueController from '../controllers/uniqueFeaturesController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/collab-docs', uniqueController.listDocs);
router.post('/collab-docs', uniqueController.createDoc);
router.put('/collab-docs/:id', uniqueController.updateDoc);

router.get('/focus-rooms', uniqueController.listRooms);
router.post('/focus-rooms', uniqueController.createRoom);
router.post('/focus-rooms/:id/join', uniqueController.toggleJoinRoom);

router.get('/exam-prep', uniqueController.examPrep);
router.get('/knowledge-graph', uniqueController.knowledgeGraph);

router.get('/mentorship', uniqueController.mentorshipList);
router.post('/mentorship', uniqueController.mentorshipRequest);
router.patch('/mentorship/:id', uniqueController.mentorshipRespond);

router.get('/portfolio/:userId?', uniqueController.portfolio);

export default router;
