import express from 'express';
import {
  createScene,
  getScenes,
  updateScene,
  deleteScene,
  activateScene,
} from '../controllers/scene.controller';
import { protect } from '../middlewares/auth';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getScenes)
  .post(createScene);

router.route('/:id')
  .put(updateScene)
  .delete(deleteScene);

router.post('/:id/activate', activateScene);

export default router;
