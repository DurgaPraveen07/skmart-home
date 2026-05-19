import { Request, Response } from 'express';
import Automation from '../models/Automation';
import Log from '../models/Log';

export const createAutomation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, trigger, actions, enabled } = req.body;
    // @ts-ignore
    const userId = req.user._id;

    const automation = await Automation.create({ userId, name, trigger, actions, enabled });
    res.status(201).json(automation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const getAutomations = async (req: Request, res: Response): Promise<void> => {
  try {
    // @ts-ignore
    const userId = req.user._id;
    const automations = await Automation.find({ userId }).sort({ createdAt: -1 });
    res.json(automations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const updateAutomation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;

    const automation = await Automation.findOneAndUpdate(
      { _id: id, userId },
      { ...req.body },
      { new: true }
    );

    if (!automation) {
      res.status(404).json({ message: 'Automation not found' });
      return;
    }

    res.json(automation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const deleteAutomation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;

    const automation = await Automation.findOneAndDelete({ _id: id, userId });

    if (!automation) {
      res.status(404).json({ message: 'Automation not found' });
      return;
    }

    res.json({ message: 'Automation deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const triggerAutomation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user._id;

    const automation = await Automation.findOneAndUpdate(
      { _id: id, userId },
      { lastTriggered: new Date(), $inc: { triggerCount: 1 } },
      { new: true }
    );

    if (!automation) {
      res.status(404).json({ message: 'Automation not found' });
      return;
    }

    // Log the manual trigger
    await Log.create({
      userId,
      type: 'automation',
      action: 'MANUAL_TRIGGER',
      source: 'manual',
      message: `Automation "${automation.name}" manually triggered`,
    });

    res.json({ message: 'Automation triggered', automation });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
