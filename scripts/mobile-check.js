// Opens each screen at phone size (390x844, touch) and fails on sideways scrolling, tap targets under 44px or page errors.
//   npm run build && node scripts/mobile-check.js            checks READY routes (exit 1 on any failure)
//   node scripts/mobile-check.js --all                       also lists the not-yet-redesigned routes (never fails)
//   node scripts/mobile-check.js --shots scripts/tmp/mobile  also saves a screenshot per route
import { mkdtemp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer';

// Routes that have been rebuilt for phones: these must pass. Each redesign task appends its routes.
export const READY = ['/__kit'];
// Everything else still on the old layout: reported with --all so progress is visible.
const PENDING = ['/', '/videos', '/flyers', '/styles', '/pricing'];

const args = process.argv.slice(2);
const all = args.includes('--all');
const shotsDir = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
if (shotsDir) await mkdir(shotsDir, { recursive: true });

const dataDir = await mkdtemp(path.join(tmpdir(), 'animora-mobile-'));
const PORT = 3990;
Object.assign(process.env, {
  DATA_DIR: dataDir, PORT: String(PORT), PUBLIC_BASE_URL: `http://localhost:${PORT}`, AI_MODE: 'offline', AUTH: 'off',
  PAYMENT_PROVIDER: 'sandbox', DATABASE_URL: '', SUPABASE_URL: '', SEED_DEMO_HISTORY: 'false', RUN_WORKER: 'false', ADMIN_KEY: 'mobile-key',
});
const { createApp } = await import('../server/index.js');
const { closeDb } = await import('../server/db/index.js');
const server = (await createApp()).listen(PORT);
const base = `http://localhost:${PORT}`;

const browser = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });

// Runs inside the page: what is wrong with this screen?
function audit() {
  const problems = [];
  const w = window.innerWidth;
  if (document.documentElement.scrollWidth > w + 1) problems.push(`sideways scroll: page is ${document.documentElement.scrollWidth}px wide in a ${w}px window`);
  const label = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''} "${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 24)}"`;
  for (const e of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab]')) {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    if (r.width <= 2 || r.height <= 2 || cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') continue;   // not on screen / screen-reader only
    if (e.closest('[data-tap-ok]')) continue;
    if (e.tagName === 'A' && e.closest('p, li') && cs.display === 'inline') continue;                                              // a link inside a sentence
    if (r.width < 43.5 || r.height < 43.5) problems.push(`small tap target ${Math.round(r.width)}x${Math.round(r.height)}: ${label(e)}`);
    if (r.right > w + 1 || r.left < -1) problems.push(`off screen: ${label(e)}`);
  }
  return problems;
}

let failed = 0;
async function check(route, mustPass) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') ? rq.respond({ status: 200, contentType: 'text/javascript', body: '' }) : rq.continue()));   // Vercel's analytics script only exists on Vercel
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('animora-admin-key-test', '1'); } catch { /* fine */ } });
  await page.goto(base + route, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 400));
  const problems = [...errors, ...(await page.evaluate(audit))];
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, (route === '/' ? 'home' : route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')) + '.png') });
  await page.close();
  if (problems.length) { if (mustPass) failed++; console.log(`${mustPass ? 'FAIL' : 'todo'}  ${route}`); [...new Set(problems)].slice(0, 8).forEach((p) => console.log('        ' + p)); }
  else console.log(`PASS  ${route}`);
}

// Navigation: a docked bottom bar with five slots on library screens, none inside a project; "Me" and "Create" open bottom sheets.
async function checkNav() {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') ? rq.respond({ status: 200, contentType: 'text/javascript', body: '' }) : rq.continue()));
  const bad = [];
  for (const route of ['/videos', '/flyers', '/styles']) {
    await page.goto(base + route, { waitUntil: 'networkidle2' });
    const bar = await page.evaluate(() => { const n = document.querySelector('nav.dock'); if (!n) return null; const r = n.getBoundingClientRect(); return { left: r.left, width: r.width, bottom: r.bottom, h: r.height, slots: n.querySelectorAll('a, button').length, vh: innerHeight }; });
    if (!bar) { bad.push(`${route}: no bottom tab bar`); continue; }
    if (bar.slots !== 5) bad.push(`${route}: tab bar has ${bar.slots} slots, wanted 5`);
    if (Math.round(bar.left) !== 0 || Math.round(bar.width) !== 390 || Math.round(bar.bottom) !== bar.vh) bad.push(`${route}: tab bar is not docked edge to edge (left ${Math.round(bar.left)}, width ${Math.round(bar.width)}, bottom ${Math.round(bar.bottom)})`);
    if (bar.h < 56) bad.push(`${route}: tab bar is only ${Math.round(bar.h)}px tall`);
  }
  await page.goto(base + '/videos', { waitUntil: 'networkidle2' });
  await page.evaluate(() => [...document.querySelectorAll('nav.dock button')].find((b) => /me/i.test(b.getAttribute('aria-label') || b.textContent))?.click());
  await new Promise((r) => setTimeout(r, 400));
  if (!(await page.$('.m-sheet'))) bad.push('Me does not open a bottom sheet');
  await page.keyboard.press('Escape'); await new Promise((r) => setTimeout(r, 400));
  if (await page.$('.m-sheet')) bad.push('Escape does not close the Me sheet');
  await page.evaluate(() => [...document.querySelectorAll('nav.dock button')].find((b) => /create/i.test(b.getAttribute('aria-label') || b.textContent))?.click());
  await new Promise((r) => setTimeout(r, 400));
  if (!(await page.$('.m-sheet'))) bad.push('Create does not open a bottom sheet');
  await page.goto(base + '/new/video', { waitUntil: 'networkidle2' });
  if (await page.$('nav.dock')) bad.push('/new/video still shows the tab bar');
  await page.close();
  if (bad.length) { failed++; console.log('FAIL  navigation'); bad.forEach((b) => console.log('        ' + b)); } else console.log('PASS  navigation');
}

for (const r of READY) await check(r, true);
await checkNav();
if (all) for (const r of PENDING) await check(r, false);

await browser.close(); server.close(); await closeDb();
console.log(failed ? `\n${failed} route(s) FAILED` : '\nAll ready routes pass on a phone');
process.exit(failed ? 1 : 0);
