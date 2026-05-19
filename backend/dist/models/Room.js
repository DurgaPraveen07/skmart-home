"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const roomSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    icon: {
        type: String,
        default: 'House',
    },
    color: {
        type: String,
        default: '#45a29e',
    },
    floor: {
        type: Number,
        default: 1,
    },
}, { timestamps: true });
const Room = mongoose_1.default.model('Room', roomSchema);
exports.default = Room;
