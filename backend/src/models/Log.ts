import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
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
  payload: mongoose.Schema.Types.Mixed,
  message: String,
  ipAddress: String,
}, { timestamps: true });

// TTL index — logs expire after 30 days
logSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

const Log = mongoose.model('Log', logSchema);
export default Log;
