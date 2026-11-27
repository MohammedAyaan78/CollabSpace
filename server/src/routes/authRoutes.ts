import { Router } from 'express';
import {
  register,
  login,
  getCurrentUser,
  updateProfile,
  getDemoUsers,
  demoLogin,
  registerSchema,
  loginSchema,
} from '../controllers/authController';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.get('/me', requireAuth, getCurrentUser);
router.put('/profile', requireAuth, updateProfile);
router.get('/demo-users', getDemoUsers);
router.post('/demo-login', demoLogin);

export default router;

