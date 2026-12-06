import express from 'express';
import Story from '../models/Story.js';
import StoryNode from '../models/StoryNode.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { genre } = req.query;
    const filter = typeof genre === 'string' && genre ? { genre } : {};
    const stories = await Story.find(filter)
      .populate('authorId', 'username')
      .sort({ createdAt: -1 });
    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stories', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const story = await Story.findById(req.params.id).populate('authorId', 'username');
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }
    res.json(story);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch story', error: error.message });
  }
});

// Creates a story and its opening section together.
router.post('/', requireAuth, async (req, res) => {
  const body = req.body ?? {};
  const missing = ['title', 'genre', 'summary', 'content'].filter(
    (f) => typeof body[f] !== 'string' || !body[f].trim()
  );
  if (missing.length) {
    return res.status(400).json({ message: `Required: ${missing.join(', ')}` });
  }

  let story;
  try {
    const { title, genre, summary, content } = body;
    story = new Story({ title, genre, summary, authorId: req.user.id });
    const root = new StoryNode({
      storyId: story._id,
      authorId: req.user.id,
      content,
      depth: 1,
      isCanon: true,
    });
    story.rootNodeId = root._id;
    await root.save();
    await story.save();
    res.status(201).json(story);
  } catch (error) {
    if (story) await StoryNode.deleteMany({ storyId: story._id }).catch(() => {});
    res.status(500).json({ message: 'Failed to create story', error: error.message });
  }
});

export default router;