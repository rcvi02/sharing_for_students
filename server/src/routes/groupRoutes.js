import { Router } from 'express';
import * as groupController from '../controllers/groupController.js';
import { authenticate, optionalAuthenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  createGroupSchema,
  groupAnnouncementSchema,
  groupEventSchema,
} from '../validators/communityValidator.js';

const router = Router();

router.get('/', groupController.list);
router.post('/', authenticate, validate(createGroupSchema), groupController.create);
router.get('/:id', optionalAuthenticate, groupController.detail);
router.post('/:id/join', authenticate, groupController.toggleJoin);
router.post('/:id/announcements', authenticate, validate(groupAnnouncementSchema), groupController.addAnnouncement);
router.post('/:id/events', authenticate, validate(groupEventSchema), groupController.addEvent);

export default router;
