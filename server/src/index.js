import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import storyRoutes from './routes/storyRoutes.js';
import nodeRoutes from './routes/nodeRoutes.js';
import authRoutes from './routes/authRoutes.js';
import './models/User.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'forklore-api' });
});

app.use('/api/stories', storyRoutes);
app.use('/api/nodes', nodeRoutes);
app.use('/api/auth', authRoutes);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});