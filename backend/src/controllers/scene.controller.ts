import { Request, Response } from 'express';
import Scene from '../models/Scene';
import Log from '../models/Log';

export const createScene = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, icon, color, description, actions } = req.body;
    // @ts-ignore
    const userId = req.user._id;

    const scene = await Scene.create({ userId, name, icon, color, description, actions });
    res.status(201).json(scene);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const getScenes = async (req: Request, res: Response): Promise<void> => {
  try {
    // @ts-ignore
    const userId = req.user._id;
    const scenes = await Scene.find({ userId }).sort({ createdAt: -1 });
    res.json(scenes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const updateScene = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;

    const scene = await Scene.findOneAndUpdate(
      { _id: id, userId },
      { ...req.body },
      { new: true }
    );

    if (!scene) {
      res.status(404).json({ message: 'Scene not found' });
      return;
    }

    res.json(scene);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const deleteScene = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;

    const scene = await Scene.findOneAndDelete({ _id: id, userId });
    if (!scene) {
      res.status(404).json({ message: 'Scene not found' });
      return;
    }

    res.json({ message: 'Scene deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const activateScene = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;

    const scene = await Scene.findOneAndUpdate(
      { _id: id, userId },
      { lastActivated: new Date(), $inc: { activationCount: 1 } },
      { new: true }
    );

    if (!scene) {
      res.status(404).json({ message: 'Scene not found' });
      return;
    }

    // Log scene activation
    await Log.create({
      userId,
      type: 'scene',
      action: 'SCENE_ACTIVATED',
      source: 'manual',
      message: `Scene "${scene.name}" activated`,
    });

    // In a real system, here you'd publish MQTT commands to each device in scene.actions
    res.json({ message: `Scene "${scene.name}" activated`, scene });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
