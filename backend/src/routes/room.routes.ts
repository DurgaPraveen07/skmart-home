import express from 'express';
import { createRoom, getRooms, updateRoom, deleteRoom } from '../controllers/room.controller';
import { protect } from '../middlewares/auth';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getRooms)
  .post(createRoom);

router.route('/:id')
  .put(updateRoom)
  .delete(deleteRoom);

export default router;
