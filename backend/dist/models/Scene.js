"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const sceneSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    icon: {
        type: String,
        default: 'Star',
    },
    color: {
        type: String,
        default: '#45a29e',
    },
    description: String,
    isPreset: {
        type: Boolean,
        default: false, // true for Movie/Sleep/Away/Gaming/Emergency
    },
    actions: [{
            deviceId: { type: String, required: true },
            command: { type: String, enum: ['ON', 'OFF', 'TOGGLE'], required: true },
            delay: { type: Number, default: 0 },
        }],
    lastActivated: Date,
    activationCount: { type: Number, default: 0 },
}, { timestamps: true });
const Scene = mongoose_1.default.model('Scene', sceneSchema);
exports.default = Scene;
