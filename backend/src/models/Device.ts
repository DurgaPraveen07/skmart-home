import mongoose from 'mongoose';

const deviceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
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
    type: mongoose.Schema.Types.ObjectId,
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

const Device = mongoose.model('Device', deviceSchema);
export default Device;
