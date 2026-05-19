import express from 'express';
import {
  registerUser,
  loginUser,
  getProfile,
  forgotPassword,
  resetPassword,
  changePassword,
} from '../controllers/auth.controller';
import { protect } from '../middlewares/auth';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getProfile);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.put('/change-password', protect, changePassword);

export default router;
