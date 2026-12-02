import mongoose from 'mongoose';

const storyNodeSchema = new mongoose.Schema({
  storyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Story', required: true, index: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'StoryNode', default: null, index: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: '', trim: true },
  choicePrompt: { type: String, default: '', trim: true },
  content: { type: String, required: true },
  depth: { type: Number, required: true, min: 1 },
  netScore: { type: Number, default: 0 },
  isCanon: { type: Boolean, default: false },
  isEnding: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('StoryNode', storyNodeSchema);