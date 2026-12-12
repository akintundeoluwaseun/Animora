// Opens each screen at phone size (390x844, touch) and fails on sideways scrolling, tap targets under 44px or page errors.
//   npm run build && node scripts/mobile-check.js            checks READY routes (exit 1 on any failure)
//   node scripts/mobile-check.js --all                       also lists the not-yet-redesigned routes (never fails)
//   node scripts/mobile-check.js --shots scripts/tmp/mobile  also saves a screenshot per route
import { mkdtemp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer';

// Routes that have been rebuilt for phones: these must pass. Each redesign task appends its routes.
export const READY = ['/', '/videos@empty', '/videos@full', '/flyers@empty', '/flyers@full', '/styles@full', '/pricing@full', '/checkout@full', '/admin'];
// Everything else still on the old layout: reported with --all so progress is visible.
const PENDING = [];
// Each device key is its own private account. 'empty' never makes anything; 'full' gets seeded projects (one with a very long name).
const KEYS = { empty: 'e'.repeat(32), full: 'f'.repeat(32), make: 'a'.repeat(32) };
const LONG = 'Kemi Cakes and Pastries, birthday and wedding cakes, cupcakes and small chops, free delivery across Ado Ekiti and Ibadan this December';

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
const { q, closeDb } = await import('../server/db/index.js');
const server = (await createApp()).listen(PORT);
const base = `http://localhost:${PORT}`;

const seed = async (key, kind, title) => {
  const res = await fetch(`${base}/api/projects`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-animora-key': key }, body: JSON.stringify({ kind, title }) });
  if (!res.ok) throw new Error(`seed failed: ${res.status} ${await res.text()}`);
};
for (const [kind, title] of [['video', 'Kemi Cakes'], ['video', LONG], ['video', 'Tunde birthday'], ['flyer', 'Owambe night'], ['flyer', LONG]]) await seed(KEYS.full, kind, title);
// The list hides projects nobody has put anything into, so give each seeded one a name; one video is "ready" so its full menu shows.
await q(`UPDATE projects SET brief_json = COALESCE(brief_json, '{}'::jsonb) || jsonb_build_object('name', title)`);
await q(`UPDATE projects SET status = 'ready', code_html = '<p>x</p>' WHERE title = 'Kemi Cakes'`);

// One finished video made through the offline AI, for the studio and render screens.
const hdr = { 'content-type': 'application/json', 'x-animora-key': KEYS.make };
const post = async (url, body) => (await fetch(base + url, { method: 'POST', headers: hdr, body: JSON.stringify(body || {}) })).json();
const made = (await post('/api/projects', { kind: 'video', title: 'Kemi Cakes promo' })).project;
for (const msg of ["Kemi Cakes, we bake birthday and wedding cakes", 'Birthday cake ₦15,000, Cupcakes (6) ₦4,500, Free delivery in Ado', '08061234567, 3 Fajuyi Road, Ado Ekiti', 'no', '3', 'pink and gold, whatsapp status, 20 seconds']) await post(`/api/projects/${made.id}/chat`, { message: msg });
let said = await post(`/api/projects/${made.id}/chat`, { message: 'yes, generate it' });
await post(`/api/projects/${made.id}/generate`);
for (let i = 0; i < 60; i++) { const r = await (await fetch(`${base}/api/projects/${made.id}`, { headers: hdr })).json(); if (r.project?.code) break; await new Promise((r2) => setTimeout(r2, 500)); }
const PID = made.id;
if (process.env.DEBUG_SEED) { const r = await (await fetch(`${base}/api/projects/${PID}`, { headers: hdr })).json(); console.log('seed', !!r.project.plan, !!r.project.code, r.project.gen, said.planReady, said.error); }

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
async function check(spec, mustPass) {
  const [route, who] = spec.split('@');
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') ? rq.respond({ status: 200, contentType: 'text/javascript', body: '' }) : rq.continue()));   // Vercel's analytics script only exists on Vercel
  if (who) await page.evaluateOnNewDocument((k) => { try { localStorage.setItem('animora-key', k); } catch { /* fine */ } }, KEYS[who]);
  await page.goto(base + route, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 400));
  const problems = [...errors, ...(await page.evaluate(audit))];
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, (route === '/' ? 'home' : route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')) + (who ? '-' + who : '') + '.png') });
  await page.close();
  if (problems.length) { if (mustPass) failed++; console.log(`${mustPass ? 'FAIL' : 'todo'}  ${spec}`); [...new Set(problems)].slice(0, 8).forEach((p) => console.log('        ' + p)); }
  else console.log(`PASS  ${spec}`);
}

// Navigation: a floating bottom dock with three slots (Home, Create, Library) on app screens, none inside a project; the avatar (Me) and Create open bottom sheets.
async function checkNav() {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') ? rq.respond({ status: 200, contentType: 'text/javascript', body: '' }) : rq.continue()));
  const bad = [];
  for (const route of ['/', '/videos', '/flyers', '/styles']) {
    await page.goto(base + route, { waitUntil: 'networkidle2' });
    const bar = await page.evaluate(() => { const n = document.querySelector('nav.dock'); if (!n) return null; const r = n.getBoundingClientRect(); return { left: r.left, width: r.width, bottom: r.bottom, h: r.height, slots: n.querySelectorAll('a, button').length, vh: innerHeight }; });
    if (!bar) { bad.push(`${route}: no bottom tab bar`); continue; }
    if (bar.slots !== 3) bad.push(`${route}: dock has ${bar.slots} slots, wanted 3`);
    if (Math.round(bar.bottom) !== bar.vh) bad.push(`${route}: dock is not at the bottom (bottom ${Math.round(bar.bottom)} of ${bar.vh})`);
    if (bar.h < 56) bad.push(`${route}: dock is only ${Math.round(bar.h)}px tall`);
  }
  await page.goto(base + '/videos', { waitUntil: 'networkidle2' });
  await page.evaluate(() => document.querySelector('header.m-bar button[aria-label^="Me"]')?.click());
  await new Promise((r) => setTimeout(r, 400));
  if (!(await page.$('.m-sheet'))) bad.push('Me does not open a bottom sheet');
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, 'me.png') });
  await page.keyboard.press('Escape'); await new Promise((r) => setTimeout(r, 400));
  if (await page.$('.m-sheet')) bad.push('Escape does not close the Me sheet');
  await page.evaluate(() => [...document.querySelectorAll('nav.dock button')].find((b) => /create/i.test(b.getAttribute('aria-label') || b.textContent))?.click());
  await new Promise((r) => setTimeout(r, 400));
  if (!(await page.$('.m-sheet'))) bad.push('Create does not open a bottom sheet');
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, 'create-sheet.png') });
  await page.goto(base + '/new/video', { waitUntil: 'networkidle2' });
  if (await page.$('nav.dock')) bad.push('/new/video still shows the tab bar');
  await page.close();
  if (bad.length) { failed++; console.log('FAIL  navigation'); bad.forEach((b) => console.log('        ' + b)); } else console.log('PASS  navigation');
}

// Library: a project's ⋯ opens a bottom sheet; deleting names the project and can be backed out of.
async function checkLibrary() {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') ? rq.respond({ status: 200, contentType: 'text/javascript', body: '' }) : rq.continue()));
  await page.evaluateOnNewDocument((k) => { try { localStorage.setItem('animora-key', k); } catch { /* fine */ } }, KEYS.full);
  const bad = [];
  const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
  await page.goto(base + '/videos', { waitUntil: 'networkidle2' });
  const rows = await page.$$eval('main ul > li', (l) => l.length);
  if (rows !== 4) bad.push(`/videos shows ${rows - 1} projects, wanted the 3 seeded videos`);
  const flyersOnVideos = await page.evaluate(() => /Owambe night/.test(document.body.innerText));
  if (flyersOnVideos) bad.push('/videos lists a flyer');
  await page.click('button[aria-label^="More for"]'); await wait();
  if (!(await page.$('.m-sheet'))) bad.push('the ⋯ button does not open a bottom sheet');
  const clickItem = (re) => page.evaluate((src) => { const b = [...document.querySelectorAll('.m-sheet button')].find((x) => new RegExp(src, 'i').test(x.textContent)); b?.click(); return !!b; }, re);
  if (!(await clickItem('^Delete'))) bad.push('no Delete item in the sheet');
  await wait();
  const title = await page.$eval('.m-sheet h2', (h) => h.textContent).catch(() => '');
  if (!/^Delete “/.test(title)) bad.push(`delete does not name the project: "${title}"`);
  await clickItem('^Keep it'); await wait();
  const still = await page.$$eval('main ul > li', (l) => l.length);
  if (still !== 4) bad.push('Keep it still removed a project');
  await page.close();
  if (bad.length) { failed++; console.log('FAIL  library'); bad.forEach((b) => console.log('        ' + b)); } else console.log('PASS  library');
}

// Create flow: one question per screen, a thumb-reach button that stays above the keyboard, Back works, no desktop columns.
async function checkCreate() {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') ? rq.respond({ status: 200, contentType: 'text/javascript', body: '' }) : rq.continue()));
  await page.evaluateOnNewDocument((k) => { try { localStorage.setItem('animora-key', k); } catch { /* fine */ } }, KEYS.empty);
  const bad = [];
  const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));
  const heading = () => page.$eval('main h2', (h) => h.textContent).catch(() => '');
  const tapOption = (re) => page.evaluate((src) => { const b = [...document.querySelectorAll('main .option')].find((x) => new RegExp(src, 'i').test(x.textContent)); b?.click(); return !!b; }, re);
  await page.goto(base + '/new/video', { waitUntil: 'networkidle2' });
  await page.waitForSelector('main h2', { timeout: 15000 });
  if (await page.$('.wiz-rail, .wiz-side, .wiz-grid')) bad.push('the desktop columns (rail / side panel) are still in the page');
  if (!(await page.$('.plan-progress'))) bad.push('no progress line');
  bad.push(...(await page.evaluate(audit)).map((p) => `question 1: ${p}`));
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, 'create-1.png') });
  if (!(await tapOption('ask me questions'))) bad.push('no "Ask me questions" option'); await wait();
  if (!(await tapOption('food'))) bad.push('no Food option'); await wait();
  const nameQ = await heading();
  if (!/called/i.test(nameQ)) bad.push(`expected the name question, got "${nameQ}"`);
  await page.type('textarea#wiz-in', 'Kemi Cakes');
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, 'create-name.png') });
  await page.setViewport({ width: 390, height: 500, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await wait(600);   // like the keyboard opening
  const btn = await page.evaluate(() => { const b = document.querySelector('button[type=submit].plan-go'); if (!b) return null; const r = b.getBoundingClientRect(); return { bottom: r.bottom, top: r.top, h: r.height, vh: innerHeight, off: b.disabled }; });
  if (!btn) bad.push('no Continue button on a typed question');
  else {
    if (btn.bottom > btn.vh + 1 || btn.top < 0) bad.push(`Continue is not on screen when the keyboard is up (top ${Math.round(btn.top)}, bottom ${Math.round(btn.bottom)}, window ${btn.vh})`);
    if (btn.h < 48) bad.push(`Continue is only ${Math.round(btn.h)}px tall`);
  }
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await wait();
  if (await page.$('button.plan-back')) { await page.click('button.plan-back'); await wait(); if (/called/i.test(await heading())) bad.push('Back did not return to the previous question'); } else bad.push('no Back button');
  await page.close();
  if (bad.length) { failed++; console.log('FAIL  create flow'); bad.forEach((b) => console.log('        ' + b)); } else console.log('PASS  create flow');
}

async function checkStudio() {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') ? rq.respond({ status: 200, contentType: 'text/javascript', body: '' }) : rq.continue()));
  await page.evaluateOnNewDocument((k) => { try { localStorage.setItem('animora-key', k); } catch { /* fine */ } }, KEYS.make);
  const bad = [];
  const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));
  await page.goto(`${base}/p/${PID}/studio`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('iframe', { timeout: 15000 }).catch(() => bad.push('no preview on the studio screen'));
  await wait(600);
  bad.push(...(await page.evaluate(audit)));
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, 'studio.png') });
  const geo = await page.evaluate(() => { const f = document.querySelector('iframe')?.getBoundingClientRect(); const c = document.querySelector('.studio-composer')?.getBoundingClientRect(); return { fw: f?.width, ft: f?.top, c: c && { top: c.top, bottom: c.bottom }, vh: innerHeight, desk: !!document.querySelector('[role=tablist]') }; });
  if (geo.desk) bad.push('the desktop tab strip is still on the studio screen');
  if (!geo.c) bad.push('no bottom composer'); else if (geo.c.bottom > geo.vh + 1) bad.push('composer is below the screen');
  const tools = await page.evaluate(() => [...document.querySelectorAll('.studio-tools button')].map((b) => b.textContent.trim()));
  if (!tools.length) bad.push('no tool buttons (Size, Sound, ...)');
  else {
    await page.evaluate(() => document.querySelector('.studio-tools button')?.click()); await wait();
    if (!(await page.$('.m-sheet'))) bad.push('a tool button does not open a bottom sheet');
  }
  await page.close();
  if (bad.length) { failed++; console.log('FAIL  studio'); [...new Set(bad)].slice(0, 8).forEach((b) => console.log('        ' + b)); } else console.log('PASS  studio');
}
async function checkRender() {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') ? rq.respond({ status: 200, contentType: 'text/javascript', body: '' }) : rq.continue()));
  await page.evaluateOnNewDocument((k) => { try { localStorage.setItem('animora-key', k); } catch { /* fine */ } }, KEYS.make);
  const bad = [];
  await page.goto(`${base}/p/${PID}/render`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 500));
  bad.push(...(await page.evaluate(audit)));
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, 'render.png') });
  if (!(await page.$('.render-go'))) bad.push('no thumb-reach Generate button');
  if (await page.$('[role=tablist], .segmented')) bad.push('desktop project tabs are still on the render screen');
  await page.close();
  if (bad.length) { failed++; console.log('FAIL  render'); [...new Set(bad)].slice(0, 8).forEach((b) => console.log('        ' + b)); } else console.log('PASS  render');
}

// Admin with the key already entered: stat grid, snapping charts, stacked lists, Lock tucked in a menu.
async function checkAdmin() {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (rq) => (rq.url().includes('/_vercel/') ? rq.respond({ status: 200, contentType: 'text/javascript', body: '' }) : rq.continue()));
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('animora-admin-key', 'mobile-key'); } catch { /* fine */ } });
  const bad = [];
  await page.goto(base + '/admin', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 600));
  bad.push(...(await page.evaluate(audit)));
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, 'admin-data.png') });
  if (await page.$('nav.dock')) bad.push('the app tab bar is showing on the admin screen');
  if (await page.$('table')) bad.push('a table is on the phone admin screen');
  if (!(await page.$('button[aria-label="Refresh"]'))) bad.push('no Refresh button in the top bar');
  if (!(await page.$('.admin-charts'))) bad.push('no snapping chart row');
  await page.evaluate(() => document.querySelector('button[aria-label="Admin menu"]')?.click()); await new Promise((r) => setTimeout(r, 400));
  if (!(await page.$('.m-sheet'))) bad.push('the menu does not open a bottom sheet');
  await page.close();
  if (bad.length) { failed++; console.log('FAIL  admin (with data)'); [...new Set(bad)].slice(0, 8).forEach((b) => console.log('        ' + b)); } else console.log('PASS  admin (with data)');
}

for (const r of READY) await check(r, true);
await checkAdmin();
await checkStudio();
await checkRender();
await checkNav();
await checkCreate();
await checkLibrary();
if (all) for (const r of PENDING) await check(r, false);

await browser.close(); server.close(); await closeDb();
console.log(failed ? `\n${failed} route(s) FAILED` : '\nAll ready routes pass on a phone');
process.exit(failed ? 1 : 0);
