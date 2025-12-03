import express from 'express';
import Presentation from '../models/presentation';
import { authMiddleware } from '../middleware/authMiddleware';
import OpenAIService from '../services/openaiService';
import PPTXExportService from '../services/pptxExportService';

const router = express.Router();

/* ========================================================================
   1. Generate Outline
   ======================================================================== */
router.post('/outline', authMiddleware, async (req: any, res) => {
  try {
    const { prompt, title } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'prompt required' });
    }

    const oa = new OpenAIService();
    const outline = await oa.generateOutline(prompt);

    const presentation = await Presentation.create({
      userId: req.user.sub,
      title: title || outline.title || 'Untitled',
      slides: outline.slides,
      status: 'draft',
      usage: outline.usage,
    });

    return res.json({ presentation });
  } catch (err) {
    console.error("Error generating outline:", err);
    res.status(500).json({ error: 'server error' });
  }
});

/* ========================================================================
   2. Autosave / Update Presentation
   ======================================================================== */
router.put('/:id', authMiddleware, async (req: any, res) => {
  try {
    const id = req.params.id;
    const pres = await Presentation.findById(id);

    if (!pres) return res.status(404).json({ error: 'not found' });
    if (pres.userId.toString() !== req.user.sub && req.user.role !== 'admin')
      return res.status(403).json({ error: 'forbidden' });

    await Presentation.findByIdAndUpdate(id, { $set: req.body }, { new: true });

    res.json({ ok: true });
  } catch (err) {
    console.error("Error updating presentation:", err);
    res.status(500).json({ error: 'server error' });
  }
});

/* ========================================================================
   3. Export Presentation (Stub)
   ======================================================================== */
router.post('/:id/export', authMiddleware, async (req: any, res) => {
  try {
    const id = req.params.id;
    const pres = await Presentation.findById(id);

    if (!pres) return res.status(404).json({ error: "not found" });

    const exporter = new PPTXExportService();
    
    // 1. Generate PPTX file in /tmp
    const pptxPath = await exporter.generatePptx(pres);

    // 2. Upload to MinIO
    const key = `${pres._id}.pptx`;
    const fileUrl = await exporter.uploadToS3(pptxPath, key);

    // 3. Save reference
    pres.files = pres.files || {};
    pres.files.pptx = fileUrl;
    pres.status = "exported";
    await pres.save();

    res.json({ fileUrl });
  } catch (err) {
    console.error("PPTX Export Error:", err);
    res.status(500).json({ error: "export failed" });
  }
});

/* ========================================================================
   4. Get Presentation by ID
   ======================================================================== */
router.get('/:id', authMiddleware, async (req: any, res) => {
  try {
    const pres = await Presentation.findById(req.params.id);
    if (!pres) return res.status(404).json({ error: 'not found' });

    // Optional: Enforce user-only access
    if (pres.userId.toString() !== req.user.sub && req.user.role !== 'admin')
      return res.status(403).json({ error: 'forbidden' });

    res.json({ presentation: pres });
  } catch (err) {
    console.error("Error fetching presentation:", err);
    res.status(500).json({ error: 'server error' });
  }
});

/* ========================================================================
   5. Rewrite Slide (AI)
   ======================================================================== */
router.post('/:id/slides/:idx/rewrite', authMiddleware, async (req: any, res) => {
  try {
    const { id, idx } = req.params;
    const { mode } = req.body;
    if (!mode) return res.status(400).json({ error: "mode required" });

    const pres = await Presentation.findById(id);
    if (!pres) return res.status(404).json({ error: "not found" });

    if (pres.userId.toString() !== req.user.sub && req.user.role !== "admin")
      return res.status(403).json({ error: "forbidden" });

    const slide = pres.slides[idx];
    if (!slide) return res.status(404).json({ error: "slide not found" });

    const ai = new OpenAIService();
    const rewritten = await ai.rewriteSlide(slide, mode);

    pres.slides[idx] = rewritten;
    await pres.save();

    res.json({ slide: rewritten });
  } catch (err) {
    console.error("Error rewriting slide:", err);
    res.status(500).json({ error: "server error" });
  }
});

/* ========================================================================
   6. Generate Image for Slide (Pollinations)
   ======================================================================== */
router.post('/:id/slides/:idx/generate-image', authMiddleware, async (req: any, res) => {
  try {
    const { id, idx } = req.params;
    const { prompt } = req.body;

    const pres = await Presentation.findById(id);
    if (!pres) return res.status(404).json({ error: "not found" });

    if (pres.userId.toString() !== req.user.sub && req.user.role !== "admin")
      return res.status(403).json({ error: "forbidden" });

    const slide = pres.slides[idx];
    if (!slide) return res.status(404).json({ error: "slide not found" });

    const ai = new OpenAIService();
    const img = await ai.generateImageForPrompt(prompt || slide.title);

    pres.slides[idx].imageUrl = img.url;
    await pres.save();

    res.json({ slide: pres.slides[idx] });
  } catch (err) {
    console.error("Error generating image:", err);
    res.status(500).json({ error: "server error" });
  }
});

/* ======================================================================== */
export { router as presentationsRouter };
