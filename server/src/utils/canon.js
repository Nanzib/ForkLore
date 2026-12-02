import StoryNode from '../models/StoryNode.js';

export async function recalculateCanon(storyId, parentId) {
  const siblings = await StoryNode.find({ storyId, parentId }).sort({
    netScore: -1,
    createdAt: 1,
  });

  if (siblings.length === 0) return null;

  const winnerId = siblings[0]._id;

  await StoryNode.updateMany(
    { storyId, parentId },
    { $set: { isCanon: false } }
  );

  await StoryNode.findByIdAndUpdate(winnerId, { $set: { isCanon: true } });

  return winnerId;
}