"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.getSystemLogs = exports.getAllDevices = exports.getStats = exports.getAllUsers = void 0;
const User_1 = __importDefault(require("../models/User"));
const Device_1 = __importDefault(require("../models/Device"));
const Log_1 = __importDefault(require("../models/Log"));
// Admin: Get all users
const getAllUsers = async (req, res) => {
    try {
        const users = await User_1.default.find({}).select('-password').sort({ createdAt: -1 });
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getAllUsers = getAllUsers;
// Admin: Get platform statistics
const getStats = async (req, res) => {
    try {
        const totalUsers = await User_1.default.countDocuments();
        const totalDevices = await Device_1.default.countDocuments();
        const onlineDevices = await Device_1.default.countDocuments({ 'status.isOnline': true });
        const totalLogs = await Log_1.default.countDocuments();
        res.json({
            totalUsers,
            totalDevices,
            onlineDevices,
            offlineDevices: totalDevices - onlineDevices,
            totalLogs,
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getStats = getStats;
// Admin: Get all devices
const getAllDevices = async (req, res) => {
    try {
        const devices = await Device_1.default.find({}).populate('userId', 'name email').sort({ createdAt: -1 });
        res.json(devices);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getAllDevices = getAllDevices;
// Admin: Get recent system logs
const getSystemLogs = async (req, res) => {
    try {
        const logs = await Log_1.default.find({}).sort({ createdAt: -1 }).limit(100);
        res.json(logs);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getSystemLogs = getSystemLogs;
// Admin: Delete a user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        // Prevent deleting self
        // @ts-ignore
        if (req.user._id.toString() === id) {
            res.status(400).json({ message: 'Cannot delete yourself' });
            return;
        }
        await User_1.default.findByIdAndDelete(id);
        await Device_1.default.deleteMany({ userId: id });
        res.json({ message: 'User and their devices deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.deleteUser = deleteUser;
