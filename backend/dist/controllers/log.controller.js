"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearLogs = exports.getLogs = void 0;
const Log_1 = __importDefault(require("../models/Log"));
const getLogs = async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user._id;
        const { type, deviceId, limit = 50, page = 1 } = req.query;
        const filter = { userId };
        if (type)
            filter.type = type;
        if (deviceId)
            filter.deviceId = deviceId;
        const total = await Log_1.default.countDocuments(filter);
        const logs = await Log_1.default.find(filter)
            .sort({ createdAt: -1 })
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit));
        res.json({ logs, total, page: Number(page), limit: Number(limit) });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getLogs = getLogs;
const clearLogs = async (req, res) => {
    try {
        // @ts-ignore
        const userId = req.user._id;
        await Log_1.default.deleteMany({ userId });
        res.json({ message: 'All logs cleared' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.clearLogs = clearLogs;
