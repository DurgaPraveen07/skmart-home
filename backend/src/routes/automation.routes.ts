import express from 'express';
import {
  createAutomation,
  getAutomations,
  updateAutomation,
  deleteAutomation,
  triggerAutomation,
} from '../controllers/automation.controller';
import { protect } from '../middlewares/auth';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getAutomations)
  .post(createAutomation);

router.route('/:id')
  .put(updateAutomation)
  .delete(deleteAutomation);

router.post('/:id/trigger', triggerAutomation);

export default router;
