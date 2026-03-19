import mongoose from 'mongoose';

const memeSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: true
  },
  topText: {
    type: String,
    default: ''
  },
  bottomText: {
    type: String,
    default: ''
  },
  style: {
    type: String,
    enum: ['funny', 'savage', 'dark', 'wholesome'],
    default: 'funny'
  },
  font: {
    type: String,
    default: 'Impact'
  },
  fontSize: {
    type: Number,
    default: 32
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  likeCount: {
    type: Number,
    default: 0
  },
  shareCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes
memeSchema.index({ user: 1, createdAt: -1 });
memeSchema.index({ style: 1 });
memeSchema.index({ likeCount: -1 });

const Meme = mongoose.model('Meme', memeSchema);
export default Meme;