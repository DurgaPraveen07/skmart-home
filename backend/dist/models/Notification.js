"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const notificationSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
        type: String,
        enum: ['info', 'warning', 'error', 'success', 'device', 'automation'],
        default: 'info',
    },
    isRead: { type: Boolean, default: false },
    deviceId: String,
    link: String,
}, { timestamps: true });
const Notification = mongoose_1.default.model('Notification', notificationSchema);
exports.default = Notification;
