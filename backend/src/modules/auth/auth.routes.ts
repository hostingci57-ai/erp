// ============================================================================
// Nebim V3 ERP - Auth Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import {
  loginSchema,
  registerSchema,
  refreshSchema,
  changePasswordSchema,
} from './auth.schema';
import {
  login,
  register,
  refresh,
  logout,
  me,
  changePassword,
} from './auth.controller';

const router = Router();

// ---------------------------------------------------------------------------
// Public routes (no auth required)
// ---------------------------------------------------------------------------

router.post('/login', validate(loginSchema), login);
router.post('/register', validate(registerSchema), register);
router.post('/refresh', validate(refreshSchema), refresh);

// ---------------------------------------------------------------------------
// Protected routes (auth required)
// ---------------------------------------------------------------------------

router.post('/logout', authenticate, logout);
router.get('/me', authenticate, me);
router.put('/change-password', authenticate, validate(changePasswordSchema), changePassword);

export default router;
