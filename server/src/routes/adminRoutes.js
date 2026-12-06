import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { ADMIN_ROLES } from '../constants/roles.js';
import { createReportSchema } from '../validators/studyValidator.js';

const router = Router();

router.get('/taxonomy', adminController.taxonomy);
router.post('/reports', authenticate, validate(createReportSchema), adminController.submitReport);

router.use('/admin', authenticate, authorizeRoles(...ADMIN_ROLES));
router.get('/admin/analytics', adminController.analytics);
router.get('/admin/users', adminController.users);
router.patch('/admin/users/:id', adminController.updateUser);
router.get('/admin/reports', adminController.reports);
router.patch('/admin/reports/:id', adminController.resolveReport);
router.post('/admin/subjects', adminController.createSubject);
router.post('/admin/universities', adminController.createUniversity);
router.get('/admin/audit-logs', adminController.auditLogs);

export default router;
