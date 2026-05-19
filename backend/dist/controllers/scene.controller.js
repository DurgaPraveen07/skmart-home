"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.activateScene = exports.deleteScene = exports.updateScene = exports.getScenes = exports.createScene = void 0;
const Scene_1 = __importDefault(require("../models/Scene"));
const Log_1 = __importDefault(require("../models/Log"));
const createScene = async (req, res) => {
    try {
        const { name, icon, color, description, actions } = req.body;
        // @ts-ignore
        const userId = req.user._id;
        const scene = await Scene_1.default.create({ userId, name, icon, color, description, actions });
        res.status(201).json(scene);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.createScene = createScene;
const getScenes = async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user._id;
        const scenes = await Scene_1.default.find({ userId }).sort({ createdAt: -1 });
        res.json(scenes);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getScenes = getScenes;
const updateScene = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const scene = await Scene_1.default.findOneAndUpdate({ _id: id, userId }, { ...req.body }, { new: true });
        if (!scene) {
            res.status(404).json({ message: 'Scene not found' });
            return;
        }
        res.json(scene);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.updateScene = updateScene;
const deleteScene = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const scene = await Scene_1.default.findOneAndDelete({ _id: id, userId });
        if (!scene) {
            res.status(404).json({ message: 'Scene not found' });
            return;
        }
        res.json({ message: 'Scene deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.deleteScene = deleteScene;
const activateScene = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const scene = await Scene_1.default.findOneAndUpdate({ _id: id, userId }, { lastActivated: new Date(), $inc: { activationCount: 1 } }, { new: true });
        if (!scene) {
            res.status(404).json({ message: 'Scene not found' });
            return;
        }
        // Log scene activation
        await Log_1.default.create({
            userId,
            type: 'scene',
            action: 'SCENE_ACTIVATED',
            source: 'manual',
            message: `Scene "${scene.name}" activated`,
        });
        // In a real system, here you'd publish MQTT commands to each device in scene.actions
        res.json({ message: `Scene "${scene.name}" activated`, scene });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.activateScene = activateScene;
