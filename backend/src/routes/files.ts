
import express from 'express';
const router = express.Router();
// In production implement presigned URLs. This is a placeholder.
router.get('/ping', async (req, res) => {
  res.json({ ok: true });
});
export { router as filesRouter };
