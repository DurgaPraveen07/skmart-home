"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const logSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    deviceId: {
        type: String,
    },
    deviceName: String,
    type: {
        type: String,
        enum: ['command', 'status', 'heartbeat', 'automation', 'scene', 'voice', 'system', 'error'],
        required: true,
    },
    action: {
        type: String, // 'ON', 'OFF', 'CONNECT', 'DISCONNECT', 'SCENE_ACTIVATED', etc.
    },
    source: {
        type: String,
        enum: ['manual', 'automation', 'scene', 'voice_alexa', 'voice_google', 'mqtt', 'api', 'system'],
        default: 'manual',
    },
    payload: mongoose_1.default.Schema.Types.Mixed,
    message: String,
    ipAddress: String,
}, { timestamps: true });
// TTL index — logs expire after 30 days
logSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });
const Log = mongoose_1.default.model('Log', logSchema);
exports.default = Log;
