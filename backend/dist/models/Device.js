"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const deviceSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    deviceId: {
        type: String,
        unique: true,
        required: true,
    },
    deviceSecret: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ['light', 'fan', 'switch', 'plug', 'sensor'],
        required: true,
    },
    mqttTopics: {
        command: String,
        status: String,
        heartbeat: String,
        logs: String,
    },
    firmwareVersion: {
        type: String,
        default: '1.0.0'
    },
    roomId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Room',
    },
    status: {
        isOnline: { type: Boolean, default: false },
        state: { type: Boolean, default: false },
        lastSeen: { type: Date, default: Date.now },
    },
    macAddress: {
        type: String,
        unique: true,
        sparse: true, // Only unique if exists
    }
}, { timestamps: true });
const Device = mongoose_1.default.model('Device', deviceSchema);
exports.default = Device;
