import mongoose from 'mongoose';

const automationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  enabled: {
    type: Boolean,
    default: true,
  },
  trigger: {
    type: {
      type: String,
      enum: ['time', 'device_state', 'manual', 'location', 'sunrise', 'sunset'],
      required: true,
    },
    time: String,       // "07:00"
    days: [String],     // ["Mon","Tue","Wed"]
    deviceId: String,
    condition: String,  // "ON" | "OFF"
  },
  actions: [{
    deviceId: { type: String, required: true },
    command: { type: String, enum: ['ON', 'OFF', 'TOGGLE'], required: true },
    delay: { type: Number, default: 0 }, // seconds
  }],
  lastTriggered: Date,
  triggerCount: { type: Number, default: 0 },
}, { timestamps: true });

const Automation = mongoose.model('Automation', automationSchema);
export default Automation;
