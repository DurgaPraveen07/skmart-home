import { Request, Response } from 'express';
import Device from '../models/Device';
import { v4 as uuidv4 } from 'uuid';

export const createDevice = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, type, roomId } = req.body;
    // @ts-ignore
    const userId = req.user._id;

    const deviceId = uuidv4().replace(/-/g, '');
    const deviceSecret = uuidv4().replace(/-/g, '');

    const mqttTopics = {
      command: `home/${userId}/${deviceId}/command`,
      status: `home/${userId}/${deviceId}/status`,
      heartbeat: `home/${userId}/${deviceId}/heartbeat`,
      logs: `home/${userId}/${deviceId}/logs`,
    };

    const device = await Device.create({
      userId,
      deviceId,
      deviceSecret,
      name,
      type,
      mqttTopics,
      roomId,
    });

    res.status(201).json(device);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const getDevices = async (req: Request, res: Response): Promise<void> => {
  try {
    // @ts-ignore
    const userId = req.user._id;
    const devices = await Device.find({ userId });
    res.json(devices);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const deleteDevice = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;

    const device = await Device.findOneAndDelete({ _id: id, userId });
    
    if (!device) {
      res.status(404).json({ message: 'Device not found' });
      return;
    }

    res.json({ message: 'Device removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const updateDevice = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;
    const { name, roomId, firmwareVersion } = req.body;

    const device = await Device.findOneAndUpdate(
      { _id: id, userId },
      { ...(name && { name }), ...(roomId && { roomId }), ...(firmwareVersion && { firmwareVersion }) },
      { new: true }
    );

    if (!device) {
      res.status(404).json({ message: 'Device not found' });
      return;
    }

    res.json(device);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
