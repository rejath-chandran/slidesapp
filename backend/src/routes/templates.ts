
import express from 'express';
import Template from '../models/template';
import { authMiddleware } from '../middleware/authMiddleware';
const router = express.Router();

router.get('/', async (req, res) => {
  const freeOnly = req.query.freeOnly === 'true';
  const q: any = {};
  if (freeOnly) q.isPremium = false;
  const templates = await Template.find(q).limit(50);
  res.json({ templates });
});

// Admin-only create (very simplified - in prod check role)
router.post('/', authMiddleware, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'admin only' });
  const t = await Template.create(req.body);
  res.json({ template: t });
});

export { router as templatesRouter };
