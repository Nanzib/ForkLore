import mongoose from 'mongoose';

const storySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  genre: { type: String, required: true, trim: true },
  summary: { type: String, required: true, trim: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rootNodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'StoryNode', default: null },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Story', storySchema);