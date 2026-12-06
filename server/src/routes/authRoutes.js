import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { authLimiter } from '../middlewares/rateLimitMiddleware.js';
import {
  emailOnlySchema,
  googleAuthSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  tokenOnlySchema,
} from '../validators/authValidator.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/demo-login', authController.demoLogin);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/verify-email', validate(tokenOnlySchema), authController.verifyEmail);
router.post('/resend-verification', authenticate, authController.resendVerification);
router.post('/forgot-password', authLimiter, validate(emailOnlySchema), authController.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), authController.resetPassword);
router.post('/google', authLimiter, validate(googleAuthSchema), authController.googleAuth);
router.get('/me', authenticate, authController.me);

export default router;
