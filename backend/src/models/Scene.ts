import mongoose from 'mongoose';

const sceneSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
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

const Scene = mongoose.model('Scene', sceneSchema);
export default Scene;
