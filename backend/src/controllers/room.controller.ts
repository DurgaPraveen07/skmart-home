import { Request, Response } from 'express';
import Room from '../models/Room';

export const createRoom = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, icon, color, floor } = req.body;
    // @ts-ignore
    const userId = req.user._id;

    const room = await Room.create({ userId, name, icon, color, floor });
    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const getRooms = async (req: Request, res: Response): Promise<void> => {
  try {
    // @ts-ignore
    const userId = req.user._id;
    const rooms = await Room.find({ userId }).sort({ createdAt: 1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const updateRoom = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;

    const room = await Room.findOneAndUpdate(
      { _id: id, userId },
      { ...req.body },
      { new: true }
    );

    if (!room) {
      res.status(404).json({ message: 'Room not found' });
      return;
    }

    res.json(room);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const deleteRoom = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;

    const room = await Room.findOneAndDelete({ _id: id, userId });

    if (!room) {
      res.status(404).json({ message: 'Room not found' });
      return;
    }

    res.json({ message: 'Room deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
