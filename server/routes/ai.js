// The AI call for the phone app: the app runs the video engine itself, but the Gemini key stays here.
import { Router } from 'express';
import { requireAuth } from '../auth.js';
import { geminiGenerate } from '../engine/gemini.js';
import { config } from '../config.js';

const r = Router();
const hits = new Map();   // user -> recent call times (a small guard so one phone cannot drain the free allowance)
const MODELS = /^gemini-[a-z0-9.\-]+$/i;

r.post('/ai/gemini', requireAuth, async (req, res) => {
  if (!config.useGemini) return res.status(503).json({ error: 'The AI is not available right now.', busy: true });
  const now = Date.now();
  const recent = (hits.get(req.user.id) || []).filter((t) => now - t < 60e3);
  if (recent.length >= 12) return res.status(429).json({ error: 'Too many requests. Try again in a minute.', busy: true });
  hits.set(req.user.id, [...recent, now]);
  const b = req.body || {};
  const messages = (Array.isArray(b.messages) ? b.messages : []).slice(0, 8).map((m) => ({
    role: m.role === 'model' ? 'model' : 'user', text: String(m.text || '').slice(0, 60000),
    images: (Array.isArray(m.images) ? m.images : []).slice(0, 8).map((i) => ({ mimeType: String(i.mimeType || 'image/jpeg'), data: String(i.data || '') })).filter((i) => i.data.length < 6e6),
  }));
  if (!messages.length) return res.status(400).json({ error: 'Nothing to ask.' });
  try {
    const out = await geminiGenerate({
      system: String(b.system || '').slice(0, 60000), messages,
      model: MODELS.test(b.model || '') ? b.model : undefined,
      temperature: Math.min(1.5, Math.max(0, Number(b.temperature) || 0.7)),
      maxOutputTokens: Math.min(16000, Number(b.maxOutputTokens) || 8000), json: !!b.json,
      timeoutMs: Math.min(120000, Number(b.timeoutMs) || 60000), thinking: b.thinking ?? null,
    });
    res.json(out);
  } catch (e) { res.status(502).json({ error: 'The AI could not answer.', busy: true }); }
});

export default r;
