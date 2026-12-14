// Template layout audit. Builds many films (varied businesses, all aspect ratios) with the real pipeline, seeks each beat to
// its settled moment, measures where the text really is, and reports template-level defects by beat type and layout:
//   empty   - content leaves a big part of the frame empty / sits off-centre
//   overlap - two pieces of text drawn on top of each other
//   outside - text crossing the edge of the frame
//   tiny    - text too small to read on a phone
// Usage: node scripts/audit-layout.mjs [rounds]    (exit 1 when a defect class is found)
process.env.AI_MODE = 'offline';
const { parseBriefRules, cleanBrief, briefToPlanRules } = await import('../server/ai/brief.js');
const { directMotion } = await import('../server/ai/motion/director.js');
const { readMotion, motionHtml } = await import('../server/ai/motion/page.js');
const { probeFrames } = await import('../server/engine/renderer.js');
const { forget } = await import('../server/ai/motion/memory.js').catch(() => ({}));

const PROMPTS = [
  'Announcing that Greenfield School resumes on 8 January. Welcome back, everyone! Inquiries 08076911614',
  'Kemi Cakes, we bake birthday and wedding cakes in Lekki. Order on WhatsApp 0803 123 4567. Free delivery.',
  'Mama Put Kitchen sells fresh jollof rice and pounded yam daily. Call 0803 123 4567. Located at 12 Allen Avenue, Ikeja',
  'Techwave Repairs, a laptop and phone repair business in Abuja. Fast, warranty on every repair. 0701 234 5678',
  'Taskly is a task app that keeps your day organised with smart reminders. Download on the App Store',
  'Night of Glory, a church programme this Sunday 6pm at Grace Chapel, Ibadan. Come with a friend. 0802 111 2222',
  'Adire House, handmade adire fabrics and custom outfits. New collection is here. Shop at adirehouse.ng',
  'Zara Beauty Studio: braids, makeup and nails. Book now. 0805 555 1212. 5 Admiralty Way, Lekki',
];
const ASPECTS = (process.env.ASPECTS || '9:16,1:1,16:9').split(',');
const ROUNDS = Number(process.argv[2]) || 2;

const MEASURE = () => {
  const W = innerWidth, H = innerHeight, rects = [];
  const eff = (el) => { let o = 1, e = el; while (e && e !== document.body) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return 0; o *= parseFloat(cs.opacity); e = e.parentElement; } return o; };
  document.querySelectorAll('#stage *').forEach((el) => {
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(' ');
    if (!own) return;
    if (eff(el) < 0.6) return;
    const range = document.createRange(); range.selectNodeContents(el);
    const r = [...range.getClientRects()].reduce((a, b) => a ? { l: Math.min(a.l, b.left), t: Math.min(a.t, b.top), r: Math.max(a.r, b.right), b: Math.max(a.b, b.bottom) } : { l: b.left, t: b.top, r: b.right, b: b.bottom }, null);
    if (!r || r.r - r.l < 2 || r.b - r.t < 2) return;
    const cs = getComputedStyle(el);
    rects.push({ text: own.slice(0, 40), ...r, fs: parseFloat(cs.fontSize), el: el.tagName });
  });
  return { W, H, rects };
};

const defects = new Map(); let films = 0, beatsSeen = 0;
const note = (key, kind, detail) => { const k = `${key} · ${kind}`; const d = defects.get(k) || { n: 0, ex: detail }; d.n++; defects.set(k, d); };
const inter = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

for (let round = 0; round < ROUNDS; round++) for (const text of PROMPTS) for (const aspect of ASPECTS) {
  forget?.();
  const brief = cleanBrief({ ...parseBriefRules(text), kind: 'business', aspect });
  const plan = briefToPlanRules(brief);
  const r = await directMotion({ plan: { ...plan, aspect_ratio: aspect }, brief, assets: [], useAi: false });
  const html = r.code || r.html; const M = readMotion(html); if (!M) continue;
  // every layout of the beats that have several is forced too, so a template is audited even when the director would not have picked it today
  const WORDS = ['left', 'right', 'split', 'layers', 'marquee', 'frame', 'columns', 'stagger', 'bleed', 'cascade', 'editorial', 'ledger', 'triptych', 'spotlight', 'side', 'list'];
  const ENDS = ['card', 'minimal', 'poster', 'cta', 'stack', 'split'];
  const w0 = M.beats.find((b) => b.type === 'words'), e0 = M.beats.find((b) => b.type === 'end');
  const extra = [...(w0 ? WORDS.map((layout) => ({ ...w0, layout, mode: undefined })) : []), ...(e0 ? ENDS.map((layout) => ({ ...e0, layout, generic: false, tagline: 'Welcome back, everyone!', accent: [0], contacts: [{ g: 'phone', t: '0803 123 4567' }, { g: 'chat', t: '@kemicakes' }, { g: 'pin', t: '12 Allen Avenue, Ikeja' }] })) : [])];
  const forced = { ...M, beats: [...M.beats, ...extra.map((b) => ({ ...b, dur: Math.max(b.dur || 4, 4) }))] };
  const html2 = motionHtml(forced);
  let t = 0; const slots = forced.beats.map((b) => { const s = { b, at: +(t + Math.min(b.dur * 0.78, b.dur - 0.35)).toFixed(2) }; t += b.dur; return s; });
  const res = await probeFrames(html2, slots.map((s) => s.at), MEASURE, { aspectRatio: aspect }); films++;
  res.forEach(({ W, H, rects }, i) => {
    const b = slots[i].b; beatsSeen++;
    const key = `${b.type}${b.layout ? ':' + b.layout : ''}${b.mode ? ':' + b.mode : ''} [${aspect}]`;
    if (!rects.length) return;
    const u = rects.reduce((a, q) => ({ l: Math.min(a.l, q.l), t: Math.min(a.t, q.t), r: Math.max(a.r, q.r), b: Math.max(a.b, q.b) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
    const cy = (u.t + u.b) / 2 / H, cx = (u.l + u.r) / 2 / W, span = (u.b - u.t) / H;
    // content should fill a good share of the frame and sit near its optical centre; a block parked in one corner or a thin strip is the defect
    if (b.type !== 'photos' && b.type !== 'grid' && Math.abs(cy - 0.5) > 0.2 && !/:(layers|frame|bleed|marquee)/.test(key)) note(key, 'empty', `centre y ${cy.toFixed(2)}, covers ${(span * 100).toFixed(0)}% of height — "${rects[0].text}"`);
    for (const q of rects) {
      if (/:(layers|marquee|bleed)/.test(key)) continue;   // designed to run off the frame
      if (q.l < -12 || q.r > W + 12 || q.t < -12 || q.b > H + 12) note(key, 'outside', `"${q.text}" l${q.l | 0} r${q.r | 0} of ${W}`);
      if (q.fs < Math.min(W, H) * 0.024) note(key, 'tiny', `"${q.text}" ${q.fs.toFixed(0)}px on ${Math.min(W, H)}`);
    }
    for (let x = 0; x < rects.length; x++) for (let y = x + 1; y < rects.length; y++) {
      if (/:(layers|marquee|bleed)/.test(key)) continue;
      const a = rects[x], c = rects[y]; const ia = inter(a, c); if (!ia) continue;
      const small = Math.min((a.r - a.l) * (a.b - a.t), (c.r - c.l) * (c.b - c.t));
      if (ia / small > 0.25) note(key, 'overlap', `"${a.text}" over "${c.text}"`);
    }
  });
}
const rows = [...defects.entries()].sort((a, b) => b[1].n - a[1].n);
console.log(`audited ${films} films, ${beatsSeen} beats`);
rows.forEach(([k, d]) => console.log(String(d.n).padStart(3), k.padEnd(46), d.ex));
console.log(rows.length ? `\n${rows.length} defect classes` : 'no layout defects found');
process.exit(rows.length ? 1 : 0);
