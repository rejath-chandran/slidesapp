
import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import Template from '../models/template';
const router = express.Router();

router.post('/set-openai-key', authMiddleware, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'admin only' });
  // In production write to secrets manager. Here we allow setting an env var in the running container (not persisted).
  const { apiKey } = req.body;
  if (!apiKey) return res.status(400).json({ error: 'apiKey required' });
  process.env.OPENAI_API_KEY = apiKey;
  res.json({ ok: true });
});

router.get('/usage', authMiddleware, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'admin only' });
  // simplified usage payload
  res.json({ totalUsers: await (await import('../models/user')).default.countDocuments(), templates: await Template.countDocuments() });
});

export { router as adminRouter };
