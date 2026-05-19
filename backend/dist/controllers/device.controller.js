"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateDevice = exports.deleteDevice = exports.getDevices = exports.createDevice = void 0;
const Device_1 = __importDefault(require("../models/Device"));
const uuid_1 = require("uuid");
const createDevice = async (req, res) => {
    try {
        const { name, type, roomId } = req.body;
        // @ts-ignore
        const userId = req.user._id;
        const deviceId = (0, uuid_1.v4)().replace(/-/g, '');
        const deviceSecret = (0, uuid_1.v4)().replace(/-/g, '');
        const mqttTopics = {
            command: `home/${userId}/${deviceId}/command`,
            status: `home/${userId}/${deviceId}/status`,
            heartbeat: `home/${userId}/${deviceId}/heartbeat`,
            logs: `home/${userId}/${deviceId}/logs`,
        };
        const device = await Device_1.default.create({
            userId,
            deviceId,
            deviceSecret,
            name,
            type,
            mqttTopics,
            roomId,
        });
        res.status(201).json(device);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.createDevice = createDevice;
const getDevices = async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user._id;
        const devices = await Device_1.default.find({ userId });
        res.json(devices);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getDevices = getDevices;
const deleteDevice = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const device = await Device_1.default.findOneAndDelete({ _id: id, userId });
        if (!device) {
            res.status(404).json({ message: 'Device not found' });
            return;
        }
        res.json({ message: 'Device removed' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.deleteDevice = deleteDevice;
const updateDevice = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const userId = req.user._id;
        const { name, roomId, firmwareVersion } = req.body;
        const device = await Device_1.default.findOneAndUpdate({ _id: id, userId }, { ...(name && { name }), ...(roomId && { roomId }), ...(firmwareVersion && { firmwareVersion }) }, { new: true });
        if (!device) {
            res.status(404).json({ message: 'Device not found' });
            return;
        }
        res.json(device);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.updateDevice = updateDevice;
