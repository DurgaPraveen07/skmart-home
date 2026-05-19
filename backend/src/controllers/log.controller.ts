import { Request, Response } from 'express';
import Log from '../models/Log';

export const getLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    // @ts-ignore
    const userId = req.user._id;
    const { type, deviceId, limit = 50, page = 1 } = req.query;

    const filter: any = { userId };
    if (type) filter.type = type;
    if (deviceId) filter.deviceId = deviceId;

    const total = await Log.countDocuments(filter);
    const logs = await Log.find(filter)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({ logs, total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const clearLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    // @ts-ignore
    const userId = req.user._id;
    await Log.deleteMany({ userId });
    res.json({ message: 'All logs cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
