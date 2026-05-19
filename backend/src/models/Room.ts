import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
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

const Room = mongoose.model('Room', roomSchema);
export default Room;
