import mongoose from 'mongoose';

const voteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  nodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'StoryNode', required: true },
  value: { type: Number, enum: [-1, 0, 1], required: true },
});

voteSchema.index({ userId: 1, nodeId: 1 }, { unique: true });

export default mongoose.model('Vote', voteSchema);