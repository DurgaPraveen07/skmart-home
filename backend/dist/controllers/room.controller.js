"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteRoom = exports.updateRoom = exports.getRooms = exports.createRoom = void 0;
const Room_1 = __importDefault(require("../models/Room"));
const createRoom = async (req, res) => {
    try {
        const { name, icon, color, floor } = req.body;
        // @ts-ignore
        const userId = req.user._id;
        const room = await Room_1.default.create({ userId, name, icon, color, floor });
        res.status(201).json(room);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.createRoom = createRoom;
const getRooms = async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user._id;
        const rooms = await Room_1.default.find({ userId }).sort({ createdAt: 1 });
        res.json(rooms);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getRooms = getRooms;
const updateRoom = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const room = await Room_1.default.findOneAndUpdate({ _id: id, userId }, { ...req.body }, { new: true });
        if (!room) {
            res.status(404).json({ message: 'Room not found' });
            return;
        }
        res.json(room);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.updateRoom = updateRoom;
const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const room = await Room_1.default.findOneAndDelete({ _id: id, userId });
        if (!room) {
            res.status(404).json({ message: 'Room not found' });
            return;
        }
        res.json({ message: 'Room deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.deleteRoom = deleteRoom;
