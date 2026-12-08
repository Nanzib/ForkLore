import express from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import StoryNode from '../models/StoryNode.js';
import Vote from '../models/Vote.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { recalculateCanon } from '../utils/canon.js';

const router = express.Router();

function getOptionalUserId(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET).sub;
  } catch {
    return null;
  }
}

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
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid node ID' });
  }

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

    const userId = getOptionalUserId(req);
    let voteMap = {};

    if (userId) {
      const nodeIds = [node._id, ...children.map((c) => c._id)];
      const votes = await Vote.find({ userId, nodeId: { $in: nodeIds } });
      voteMap = Object.fromEntries(votes.map((v) => [v.nodeId.toString(), v.value]));
    }

    const nodeObj = { ...node.toObject(), userVote: voteMap[node._id.toString()] ?? 0 };
    const childObjs = children.map((c) => ({
      ...c.toObject(),
      userVote: voteMap[c._id.toString()] ?? 0,
    }));

    res.json({ node: nodeObj, children: childObjs, trail });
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

// Casts, updates, or clears (+1, -1, 0) the authenticated user's vote on a node.
router.post('/:id/vote', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { value } = req.body ?? {};

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid node ID' });
  }
  if (![-1, 0, 1].includes(value)) {
    return res.status(400).json({ message: 'Vote value must be -1, 0, or 1' });
  }

  try {
    const existingNode = await StoryNode.findById(id);
    if (!existingNode) {
      return res.status(404).json({ message: 'Story node not found' });
    }

    const existingVote = await Vote.findOne({ userId: req.user.id, nodeId: id });
    const prevValue = existingVote ? existingVote.value : 0;
    const delta = value - prevValue;

    await Vote.findOneAndUpdate(
      { userId: req.user.id, nodeId: id },
      { value },
      { upsert: true, new: true }
    );

    const updatedNode = await StoryNode.findByIdAndUpdate(
      id,
      { $inc: { netScore: delta } },
      { new: true }
    );

    if (updatedNode.parentId) {
      await recalculateCanon(updatedNode.storyId, updatedNode.parentId);
    }

    const refreshed = await StoryNode.findById(id);

    res.json({
      nodeId: refreshed._id,
      netScore: refreshed.netScore,
      isCanon: refreshed.isCanon,
      userVote: value,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to record vote', error: error.message });
  }
});

export default router;