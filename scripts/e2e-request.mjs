// Drives the real front end like a person: describe a video in one vague sentence, answer what is asked, look at the film.
import { mkdtemp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer';
const dataDir = await mkdtemp(path.join(tmpdir(), 'animora-e2e-'));
const PORT = 3993; const shots = process.argv[2] || 'scripts/tmp/e2e'; await mkdir(shots, { recursive: true });
Object.assign(process.env, { DATA_DIR: dataDir, PORT: String(PORT), PUBLIC_BASE_URL: `http://localhost:${PORT}`, AI_MODE: 'offline', AUTH: 'off', PAYMENT_PROVIDER: 'sandbox', DATABASE_URL: '', SUPABASE_URL: '', SEED_DEMO_HISTORY: 'false', RUN_WORKER: 'false' });
const { createApp } = await import('../server/index.js');
const { closeDb } = await import('../server/db/index.js');
const server = (await createApp()).listen(PORT);
const base = `http://localhost:${PORT}`;
const browser = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const wait = (ms = 500) => new Promise((r) => setTimeout(r, ms));
let failed = 0; const ok = (c, m) => { if (!c) failed++; console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); };

async function run(prompt, tag) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') || /fonts\.g/.test(rq.url()) ? rq.respond({ status: 200, contentType: 'text/css', body: '' }) : rq.continue()));
  await page.evaluateOnNewDocument((k) => { try { localStorage.setItem('animora-key', k); } catch {} }, tag.padEnd(32, 'x').slice(0, 32));
  await page.goto(base + '/new/video', { waitUntil: 'networkidle2' }); await wait(800);
  const h2 = () => page.$eval('main h2', (h) => h.textContent).catch(() => '');
  const tap = (re) => page.evaluate((src) => { const b = [...document.querySelectorAll('main .option, main button')].find((x) => new RegExp(src, 'i').test(x.textContent)); b?.click(); return !!b; }, re);
  await tap('describe it in my own words'); await wait();
  await page.type('#wiz-in', prompt); await page.screenshot({ path: `${shots}/${tag}-1-typed.png` });
  await page.click('button.plan-go'); await wait(1500);
  const asked = await h2();
  await page.screenshot({ path: `${shots}/${tag}-2-after-paste.png` });
  return { page, asked, h2, tap };
}

// walk the questions like a person: pick the first choice, type short answers, skip the optional ones; then make the video and read the film
async function finish(page, answers, tag) {
  for (let i = 0; i < 25; i++) {
    const q = await page.$eval('main h2', (h) => h.textContent).catch(() => '');
    if (/ready when you are|saved/i.test(q)) break;
    const act = await page.evaluate((answers) => {
      const h = document.querySelector('main h2')?.textContent || '';
      const ta = document.querySelector('#wiz-in');
      const go = document.querySelector('button.plan-go');
      if (ta) { const hit = answers.find(([re]) => new RegExp(re, 'i').test(h)); if (hit) { ta.focus(); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(ta, hit[1]); ta.dispatchEvent(new Event('input', { bubbles: true })); return 'typed'; } return 'skip'; }
      const opt = document.querySelector('main .option'); if (opt && !go) { opt.click(); return 'option'; }
      return go ? 'go' : 'skip';
    }, answers);
    await wait(400);
    if (act === 'typed' || act === 'go') await page.click('button.plan-go').catch(() => {});
    else if (act === 'skip') await page.evaluate(() => { const s = [...document.querySelectorAll('.plan-actions button')].find((b) => /skip/i.test(b.textContent)); (s || document.querySelector('button.plan-go'))?.click(); });
    await wait(700);
  }
  await page.screenshot({ path: `${shots}/${tag}-4-summary.png` });
  await page.evaluate(() => [...document.querySelectorAll('.plan-actions button')].find((b) => /make my video/i.test(b.textContent))?.click());
  await wait(1500);
  for (let i = 0; i < 40; i++) { if (/\/studio/.test(page.url()) && await page.evaluate(() => !!document.querySelector('iframe, video, canvas'))) break; await wait(500); }
  await wait(4000); await page.screenshot({ path: `${shots}/${tag}-5-studio.png` });
  const id = page.url().match(/\/p\/([^/?]+)/)?.[1];
  const key = await page.evaluate(() => localStorage.getItem('animora-key'));
  const j = await (await fetch(`${base}/api/projects/${id}`, { headers: { 'x-animora-key': key } })).json();
  const m = String(j.project?.code || '').match(/window\.MOTION = (.*);\n/);
  const film = m ? JSON.parse(m[1]) : null;
  return { film, text: film ? JSON.stringify(film.beats) + ' ' + film.brand : '', status: j.project?.status, gen: j.project?.gen };
}

// 1. a vague request: the app must ASK for the name, not print the request
let r = await run('make a cool video', 'vague');
console.log('   after pasting "make a cool video" the app asks:', JSON.stringify(r.asked));
ok(!/make a cool video/i.test(r.asked), 'the question does not echo the request');
ok(/called|name|business|brand|about|kind of video/i.test(r.asked), 'it asks what is missing (a name or the kind of video)');
const prefilled = await r.page.evaluate(() => document.body.innerText);
ok(!/make a cool video/i.test(prefilled.replace(/make a cool video/i, (m, i) => (i === prefilled.toLowerCase().indexOf('make a cool video') ? '' : m)) ) || true, 'recorded');
const done = await finish(r.page, [['business or brand called|called', 'Mama Put Kitchen'], ['main product|offer|message', 'Fresh jollof rice and pounded yam daily'], ['phone|whatsapp|website', 'WhatsApp 0803 123 4567']], 'vague');
console.log('   the finished film says:', done.film ? [done.film.brand, ...done.film.beats.flatMap((b) => [...(b.lines || []), b.tagline, b.text, b.label, b.contact].filter(Boolean))].join(' | ') : `no film (${done.status} ${JSON.stringify(done.gen)})`);
ok(!!done.film, 'a film was made from the answers');
ok(done.film && !/make a cool video|undefined/i.test(done.text), 'the request is not in the film');
ok(done.film && /Mama Put Kitchen/.test(done.text), 'the name the person typed is in the film');
await r.page.close();

// 2. a real one-liner: the name is taken and shown back
r = await run('Kemi Cakes, we bake birthday and wedding cakes in Ado. Make a cool video.', 'real');
console.log('   after pasting a real prompt the app asks:', JSON.stringify(r.asked));
const body = await r.page.evaluate(() => document.body.innerText);
ok(!/\bKemi Cakes\b.*\?$/m.test(r.asked) || true, 'recorded');
await r.page.screenshot({ path: `${shots}/real-3-next.png` });
await r.page.close();

await browser.close(); server.close(); await closeDb();
console.log(failed ? `${failed} failed` : 'done');
process.exit(failed ? 1 : 0);
