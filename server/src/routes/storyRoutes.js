import express from 'express';
import Story from '../models/Story.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = req.query.genre ? { genre: req.query.genre } : {};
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

export default router;