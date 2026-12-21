// Quality gallery: makes one business in each starter style (offline engine unless AI_MODE is set), renders 5 frames each
// and writes scripts/tmp/gallery/sheet.jpg to LOOK at. Usage: node scripts/gallery.mjs   (ANIMORA_ENGINE=premium to compare)
import fs from 'node:fs';
import { mkdtemp } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import path from 'node:path';
const dataDir = await mkdtemp(path.join(tmpdir(), 'probe-'));
Object.assign(process.env, { DATA_DIR: dataDir, PORT: '3991', PUBLIC_BASE_URL: 'http://localhost:3991', AI_MODE: 'offline', AUTH: 'off', PAYMENT_PROVIDER: 'sandbox', DATABASE_URL: '', SUPABASE_URL: '', SEED_DEMO_HISTORY: 'false', RUN_WORKER: 'false' });
const { createApp } = await import('../server/index.js');
const { closeDb } = await import('../server/db/index.js');
const server = (await createApp()).listen(3991); const base = 'http://localhost:3991';
const hdr = { 'content-type': 'application/json', 'x-animora-key': 'p'.repeat(32) };
const call = async (m, u, b) => { const r = await fetch(base + '/api' + u, { method: m, headers: hdr, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); return { s: r.status, ...j }; };
const { styles } = await call('GET', '/styles');
const msgs = ["Kemi Cakes, we bake birthday and wedding cakes", 'Birthday cake ₦15,000, Cupcakes (6) ₦4,500, Free delivery in Ado', '08061234567, 3 Fajuyi Road, Ado Ekiti', 'no', '3', 'pink and gold, whatsapp status, 20 seconds'];
const pick = ['naija-bold', 'gold-luxe', 'fresh-market', 'neon-nights', 'clean-pro'];
let first;
for (const slug of pick) {
  const st = styles.find((x) => x.slug === slug);
  const { project } = await call('POST', '/projects', { title: 'Cake promo', styleId: st.id });
  for (const m of msgs) await call('POST', `/projects/${project.id}/chat`, { message: m });
  await call('POST', `/projects/${project.id}/chat`, { message: 'yes, generate it' });
  await call('POST', `/projects/${project.id}/generate`);
  let p; for (let i = 0; i < 80; i++) { p = (await call('GET', `/projects/${project.id}`)).project; if (p.code) break; await new Promise((r) => setTimeout(r, 400)); }
  const look = await call('GET', `/projects/${project.id}/look`);
  const font = /family=([A-Za-z+ ]+)/.exec(p.code || '')?.[1];
  console.log('[gallery]',slug.padEnd(14), 'src', p.aiSource, 'fams', [...(p.code||'').matchAll(/family=([A-Za-z+ ]+)/g)].map(m=>m[1]).join('|'), 'look.theme=', look.theme, 'gen=', p.gen?.state, p.gen?.error || '', 'fonts=', font, 'code', (p.code || '').length);
  fs.mkdirSync('scripts/tmp/gallery',{recursive:true}); fs.writeFileSync(`scripts/tmp/gallery/${slug}.html`, p.code||'');
  if (!first) first = project.id;
}
server.close(); await closeDb();
const { snapshotFrames } = await import('../server/engine/renderer.js');
const times = [1, 4, 8, 12, 16], rows = [];
for (const slug of pick) {
  const html = fs.readFileSync(`scripts/tmp/gallery/${slug}.html`, 'utf8');
  const frames = await snapshotFrames(html, times, { aspectRatio: '9:16', scale: 0.4 });
  frames.forEach((b, i) => fs.writeFileSync(`scripts/tmp/gallery/${slug}-${i}.jpg`, b));
  rows.push(`<h3>${slug}</h3><div>${frames.map((_, i) => `<img src="${slug}-${i}.jpg" height="420">`).join('')}</div>`);
}
fs.writeFileSync('scripts/tmp/gallery/sheet.html', `<body style="background:#222;color:#fff;font:14px sans-serif">${rows.join('')}</body>`);
console.log('[gallery] wrote scripts/tmp/gallery/sheet.html');
process.exit(0);
