import { Request, Response } from 'express';
import User from '../models/User';
import Device from '../models/Device';
import Log from '../models/Log';

// Admin: Get all users
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Admin: Get platform statistics
export const getStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDevices = await Device.countDocuments();
    const onlineDevices = await Device.countDocuments({ 'status.isOnline': true });
    const totalLogs = await Log.countDocuments();

    res.json({
      totalUsers,
      totalDevices,
      onlineDevices,
      offlineDevices: totalDevices - onlineDevices,
      totalLogs,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Admin: Get all devices
export const getAllDevices = async (req: Request, res: Response): Promise<void> => {
  try {
    const devices = await Device.find({}).populate('userId', 'name email').sort({ createdAt: -1 });
    res.json(devices);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Admin: Get recent system logs
export const getSystemLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const logs = await Log.find({}).sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Admin: Delete a user
export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // Prevent deleting self
    // @ts-ignore
    if (req.user._id.toString() === id) {
      res.status(400).json({ message: 'Cannot delete yourself' });
      return;
    }

    await User.findByIdAndDelete(id);
    await Device.deleteMany({ userId: id });
    res.json({ message: 'User and their devices deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
