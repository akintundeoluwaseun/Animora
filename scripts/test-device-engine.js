// The phone build of the engine: bundled for a browser, run in real headless Chrome with no server at all.
// A film is made with the AI switched off (built-in designer), with a stubbed AI director, and with the AI failing.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer';
process.env.GEMINI_API_KEY = 'test-key';
execFileSync('node', ['scripts/build-device-engine.mjs'], { stdio: 'inherit' });
const { cleanBrief } = await import('../server/ai/brief.js');
const bundle = readFileSync('web/src/engine/motion-device.gen.js', 'utf8');
let failed = 0;
const bad = (c, m) => { if (!c) { failed++; console.log('FAIL', m); } };

const brief = cleanBrief({ kind: 'business', name: 'Mama Put Kitchen', category: 'Restaurant', headline: 'Home-cooked Nigerian meals', features: ['Jollof rice', 'Pounded yam', 'Pepper soup'], contact: '0803 123 4567' });
const plan = { aspect_ratio: '9:16', duration_seconds: 24, business: { name: brief.name, category: brief.category }, scenes: [] };

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.goto('about:blank');
const run = (mode) => page.evaluate(async (src, plan, brief, mode) => {
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const { directMotion, readMotion } = await import(url);
  let calls = 0;
  if (mode === 'ai') globalThis.__animoraAi = async () => { calls++; return { text: JSON.stringify({ concept: 'A warm kitchen', beats: [{ type: 'hook', dur: 3, bg: 'dark', lines: ['Hungry?'] }] }) }; };
  else if (mode === 'down') globalThis.__animoraAi = async () => { calls++; throw new Error('busy'); };
  else delete globalThis.__animoraAi;
  const r = await directMotion({ plan, brief, assets: [], useAi: mode !== 'off' });
  const d = readMotion(r.html);
  return { calls, beats: d?.beats?.length || 0, secs: d ? d.beats.reduce((a, b) => a + b.dur, 0) : 0, hasRuntime: /window\.MOTION/.test(r.html) && r.html.length > 100000, source: r.source };
}, bundle, plan, brief, mode);

const off = await run('off');
bad(off.beats >= 5 && off.hasRuntime, `built-in designer made no film in the browser (${JSON.stringify(off)})`);
bad(Math.abs(off.secs - 24) < 0.5, `the film is ${off.secs}s, not 24s`);
const ai = await run('ai');
bad(ai.calls >= 1 && ai.beats >= 5, `the AI director was not called or its film was not finished (${JSON.stringify(ai)})`);
const down = await run('down');
bad(down.calls >= 1 && down.beats >= 5 && down.hasRuntime, `a failing AI left no film (${JSON.stringify(down)})`);
bad(!errors.length, `page errors: ${errors.join('; ')}`);
await browser.close();
if (failed) { console.log(`${failed} device-engine check(s) failed`); process.exit(1); }
console.log('Device-engine checks passed (browser bundle makes films with the AI on, off and failing)');
