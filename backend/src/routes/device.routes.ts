import express from 'express';
import { createDevice, getDevices, deleteDevice, updateDevice } from '../controllers/device.controller';
import { protect } from '../middlewares/auth';

const router = express.Router();

router.use(protect);

router.route('/').post(createDevice).get(getDevices);
router.route('/:id').put(updateDevice).delete(deleteDevice);

export default router;
