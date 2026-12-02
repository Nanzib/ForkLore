import express from 'express';
import StoryNode from '../models/StoryNode.js';

const router = express.Router();

async function buildAncestorTrail(startNode) {
  const trail = [];
  let cursor = startNode;

  while (cursor) {
    trail.unshift({
      _id: cursor._id,
      depth: cursor.depth,
      title: cursor.title,
    });
    cursor = cursor.parentId ? await StoryNode.findById(cursor.parentId) : null;
  }

  return trail;
}

router.get('/:id', async (req, res) => {
  try {
    const node = await StoryNode.findById(req.params.id).populate('authorId', 'username');
    if (!node) {
      return res.status(404).json({ message: 'Story node not found' });
    }

    const [children, trail] = await Promise.all([
      StoryNode.find({ parentId: node._id })
        .populate('authorId', 'username')
        .sort({ netScore: -1, createdAt: 1 }),
      buildAncestorTrail(node),
    ]);

    res.json({ node, children, trail });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch story node', error: error.message });
  }
});

export default router;