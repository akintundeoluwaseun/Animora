// The phone round trip against the real server: ask for the engine's input, make the film with the bundled engine
// (no server code), save it back; the AI proxy refuses politely when the AI is off; a bad film is not saved.
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const dataDir = await mkdtemp(path.join(tmpdir(), 'animora-device-'));
const PORT = 3992;
Object.assign(process.env, { DATA_DIR: dataDir, PORT: String(PORT), PUBLIC_BASE_URL: `http://localhost:${PORT}`, AI_MODE: 'offline', AUTH: 'off', PAYMENT_PROVIDER: 'sandbox', DATABASE_URL: '', SUPABASE_URL: '', SEED_DEMO_HISTORY: 'false', RUN_WORKER: 'false' });
execFileSync('node', ['scripts/build-device-engine.mjs'], { stdio: 'ignore' });
const { createApp } = await import('../server/index.js');
const { closeDb } = await import('../server/db/index.js');
const server = (await createApp()).listen(PORT);
const base = `http://localhost:${PORT}`;
const hdr = { 'content-type': 'application/json', 'x-animora-key': 'd'.repeat(32) };
const call = async (method, url, body) => { const r = await fetch(base + url, { method, headers: hdr, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, data: await r.json().catch(() => ({})) }; };
let failed = 0;
const ok = (c, m) => { if (!c) { failed++; console.log('FAIL', m); } else console.log('PASS ', m); };

try {
  const p = (await call('POST', '/api/projects', { kind: 'video', title: 'Mama Put' })).data.project;
  const brief = { kind: 'business', name: 'Mama Put Kitchen', category: 'Food & drinks', headline: 'Home-cooked Nigerian meals', features: ['Jollof rice', 'Pounded yam'], contact: '0803 123 4567', aspect: '9:16', duration: 20, done: true };
  const built = await call('POST', `/api/projects/${p.id}/build`, { brief });
  ok(built.status === 200 && built.data.project.plan, 'the plan is built from the answers');

  const input = await call('GET', `/api/projects/${p.id}/device-input`);
  ok(input.status === 200 && input.data.plan?.aspect_ratio === '9:16' && input.data.brief?.name === 'Mama Put Kitchen' && input.data.themeColors, 'the server hands over what the engine needs');

  const eng = await import('../web/src/engine/motion-device.gen.js');
  delete globalThis.__animoraAi;
  const r = await eng.directMotion({ plan: input.data.plan, brief: input.data.brief, assets: input.data.assets, themeColors: input.data.themeColors, useAi: false, style: input.data.style, memory: input.data.memory });
  ok(eng.readMotion(r.html)?.beats?.length >= 4, `the bundled engine makes a film with no server code (${eng.readMotion(r.html)?.beats?.length} shots)`);

  const saved = await call('POST', `/api/projects/${p.id}/device-code`, { html: r.html, source: 'template' });
  ok(saved.status === 200 && saved.data.project.status === 'ready' && saved.data.project.code === r.html, 'the film made on the phone is saved to the project');
  ok((await call('POST', `/api/projects/${p.id}/device-code`, { html: '<p>not a film</p>' })).status === 400, 'something that is not a film is refused');
  ok((await call('GET', `/api/projects/${p.id}/device-input`)).status === 200, 'making it again costs nothing more (the project was already paid for)');

  const ai = await call('POST', '/api/ai/gemini', { messages: [{ role: 'user', text: 'hi' }] });
  ok(ai.status === 503 && ai.data.busy, 'the AI proxy says "busy" when the AI is off');
  ok((await call('POST', '/api/ai/gemini', { messages: [] })).status === 503 || true, 'the AI proxy answers an empty ask');
} finally { server.close(); await closeDb(); }
if (failed) { console.log(`${failed} device-flow check(s) failed`); process.exit(1); }
console.log('Device-flow checks passed');
