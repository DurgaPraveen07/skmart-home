"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.triggerAutomation = exports.deleteAutomation = exports.updateAutomation = exports.getAutomations = exports.createAutomation = void 0;
const Automation_1 = __importDefault(require("../models/Automation"));
const Log_1 = __importDefault(require("../models/Log"));
const createAutomation = async (req, res) => {
    try {
        const { name, trigger, actions, enabled } = req.body;
        // @ts-ignore
        const userId = req.user._id;
        const automation = await Automation_1.default.create({ userId, name, trigger, actions, enabled });
        res.status(201).json(automation);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.createAutomation = createAutomation;
const getAutomations = async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user._id;
        const automations = await Automation_1.default.find({ userId }).sort({ createdAt: -1 });
        res.json(automations);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getAutomations = getAutomations;
const updateAutomation = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const automation = await Automation_1.default.findOneAndUpdate({ _id: id, userId }, { ...req.body }, { new: true });
        if (!automation) {
            res.status(404).json({ message: 'Automation not found' });
            return;
        }
        res.json(automation);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.updateAutomation = updateAutomation;
const deleteAutomation = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const automation = await Automation_1.default.findOneAndDelete({ _id: id, userId });
        if (!automation) {
            res.status(404).json({ message: 'Automation not found' });
            return;
        }
        res.json({ message: 'Automation deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.deleteAutomation = deleteAutomation;
const triggerAutomation = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const automation = await Automation_1.default.findOneAndUpdate({ _id: id, userId }, { lastTriggered: new Date(), $inc: { triggerCount: 1 } }, { new: true });
        if (!automation) {
            res.status(404).json({ message: 'Automation not found' });
            return;
        }
        // Log the manual trigger
        await Log_1.default.create({
            userId,
            type: 'automation',
            action: 'MANUAL_TRIGGER',
            source: 'manual',
            message: `Automation "${automation.name}" manually triggered`,
        });
        res.json({ message: 'Automation triggered', automation });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.triggerAutomation = triggerAutomation;
