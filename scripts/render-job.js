// Runs on a GitHub Actions computer (see .github/workflows/render.yml): fetch one video job from the
// Animora website, record it with the same engine the server uses, and send the MP4 back in pieces.
// Usage: node scripts/render-job.js "<job url>"
import { mkdtemp, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { renderVideo } from '../server/engine/renderer.js';
import { addSfxToVideo } from '../server/engine/sfx.js';

const jobUrl = process.argv[2];
if (!jobUrl) { console.error('usage: node scripts/render-job.js <job url>'); process.exit(2); }
const u = new URL(jobUrl);
const base = `${u.origin}${u.pathname}`, token = u.searchParams.get('t');
const at = (sub) => `${base}${sub}?t=${encodeURIComponent(token)}`;
// a thumbnail straight from the finished MP4 (no second browser to start)
const thumbFrom = (file, t) => new Promise((resolve) => {
  const ff = spawn('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', 'scale=432:-2', '-q:v', '4', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { stdio: ['ignore', 'pipe', 'ignore'] });
  const chunks = []; ff.stdout.on('data', (d) => chunks.push(d));
  ff.on('close', (code) => resolve(code === 0 && chunks.length ? Buffer.concat(chunks) : null)); ff.on('error', () => resolve(null));
});
const post = async (sub, body, type = 'application/json') => {
  for (let tries = 0; ; tries++) {
    try {
      const res = await fetch(at(sub), { method: 'POST', headers: { 'Content-Type': type }, body: type === 'application/json' ? JSON.stringify(body) : body });
      if (!res.ok) throw new Error(`${sub} -> ${res.status} ${(await res.text()).slice(0, 200)}`);
      return res.json();
    } catch (e) { if (tries >= 3) throw e; await new Promise((r) => setTimeout(r, 1500 * (tries + 1))); }
  }
};

try {
  const res = await fetch(jobUrl);
  if (!res.ok) throw new Error(`job -> ${res.status}`);
  const job = await res.json();
  console.log(`render ${job.id}: ${job.duration}s ${job.aspectRatio}`);
  const dir = await mkdtemp(path.join(tmpdir(), 'animora-'));
  const outFile = path.join(dir, 'video.mp4');
  const controller = new AbortController();
  let last = 0;
  const result = await renderVideo({
    html: job.html, outFile, aspectRatio: job.aspectRatio, duration: job.duration, signal: controller.signal,
    onProgress: (p) => {
      if (Date.now() - last < 4000 && p.framesDone < p.totalFrames) return;   // progress every 4 s (fewer calls to the free server)
      last = Date.now();
      post('/progress', { percent: Math.round(p.percent * 0.95), framesDone: p.framesDone, totalFrames: p.totalFrames, etaSeconds: p.etaSeconds })
        .then((r) => { if (r.cancelled) controller.abort(); }).catch(() => {});
    },
  });
  // Sound is off across the whole system for now (2026-12-21, see server/worker.js) — same gate here
  // so a serverless/GitHub-Actions render doesn't quietly re-add it through this second code path.
  const SOUND_ENABLED = false;
  // sound mixing and the thumbnail run side by side
  const withSound = SOUND_ENABLED && job.sfx && (result.sfx?.length || result.music)
    ? addSfxToVideo(outFile, path.join(dir, 'video-sfx.mp4'), result.sfx || [], job.duration, { music: result.music }).catch((e) => { console.warn('sound skipped:', e.message); return outFile; })
    : Promise.resolve(outFile);
  const thumbSent = thumbFrom(outFile, Math.min(2, job.duration / 4)).then((t) => (t ? post('/thumb', t, 'image/jpeg') : null)).catch(() => {});
  const finalFile = await withSound;
  await thumbSent;
  const buf = await readFile(finalFile);
  const parts = Math.ceil(buf.length / job.partSize);
  // upload two pieces at a time
  let next = 0, sent = 0;
  const lane = async () => {
    while (next < parts) {
      const n = next++;
      await post(`/part/${n}`, buf.subarray(n * job.partSize, (n + 1) * job.partSize), 'application/octet-stream');
      sent++; post('/progress', { percent: 95 + Math.round((sent / parts) * 3) }).catch(() => {});
    }
  };
  await Promise.all([lane(), lane()]);
  await post('/done', { parts, size: (await stat(finalFile)).size });
  console.log(`done in ${result.elapsedSeconds}s, ${(buf.length / 1e6).toFixed(1)} MB in ${parts} part(s)`);
} catch (e) {
  console.error('render failed:', e);
  await post('/fail', { error: String(e.message).slice(0, 300) }).catch(() => {});
  process.exit(1);
}
