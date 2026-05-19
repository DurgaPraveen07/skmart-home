import express from 'express';
import {
  getAllUsers,
  getStats,
  getAllDevices,
  getSystemLogs,
  deleteUser,
} from '../controllers/admin.controller';
import { protect, adminOnly } from '../middlewares/auth';

const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/devices', getAllDevices);
router.get('/logs', getSystemLogs);

export default router;
