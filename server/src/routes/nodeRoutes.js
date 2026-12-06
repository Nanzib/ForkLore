import express from 'express';
import mongoose from 'mongoose';
import StoryNode from '../models/StoryNode.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { recalculateCanon } from '../utils/canon.js';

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

// Adds a continuation branch under an existing section.
router.post('/', requireAuth, async (req, res) => {
  const { parentId, title = '', choicePrompt, content, isEnding = false } = req.body ?? {};
  const isText = (v) => typeof v === 'string' && v.trim();

  if (!mongoose.isValidObjectId(parentId) || !isText(choicePrompt) || !isText(content)) {
    return res.status(400).json({ message: 'A valid parentId, choicePrompt and content are required' });
  }
  if (typeof title !== 'string' || typeof isEnding !== 'boolean') {
    return res.status(400).json({ message: 'title must be text and isEnding must be true or false' });
  }

  try {
    const parent = await StoryNode.findById(parentId);
    if (!parent) return res.status(404).json({ message: 'Parent section not found' });
    if (parent.isEnding) return res.status(409).json({ message: 'Cannot continue past an ending' });

    // storyId and depth come from the parent, never from the client.
    const node = await StoryNode.create({
      storyId: parent.storyId,
      parentId: parent._id,
      authorId: req.user.id,
      title,
      choicePrompt,
      content,
      depth: parent.depth + 1,
      isEnding,
    });
    await recalculateCanon(parent.storyId, parent._id);
    res.status(201).json(await StoryNode.findById(node._id));
  } catch (error) {
    res.status(500).json({ message: 'Failed to create branch', error: error.message });
  }
});

export default router;