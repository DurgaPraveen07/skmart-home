import express from 'express';
import { getLogs, clearLogs } from '../controllers/log.controller';
import { protect } from '../middlewares/auth';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getLogs)
  .delete(clearLogs);

export default router;
