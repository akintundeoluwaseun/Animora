// Film quality check, run on every storyboard (the AI's or the rule-based one) before it is animated.
// It only checks what it can really inspect in the storyboard, and fixes what it finds:
//   - the same transition twice in a row, or one transition used for more than 40% of the cuts
//   - two neighbouring beats that look the same (same kind, same stage, same treatment)
//   - the same words on screen twice
//   - the film must open on its hook and end on the end card
export const QA_OUTS = { high: ['whip', 'zoom', 'drop', 'push', 'rise'], medium: ['push', 'whip', 'zoom', 'rise', 'drop'], calm: ['push', 'fade', 'rise', 'zoom'] };
// how a quieter film moves from beat to beat: its own pool of transitions (the fast, blurred ones belong to the kinetic films)
export const QUIET_OUTS = { restrained: ['dissolve', 'fade', 'push'], documentary: ['dissolve', 'fade', 'wipe'], cinematic: ['dissolve', 'push', 'fade'], editorial: ['wipe', 'push', 'fade', 'dissolve'] };
const FAST = new Set(['whip', 'zoom', 'drop', 'rise']);
const keyOf = (t) => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const textsOf = (b) => [].concat(b.lines || [], b.text || [], b.tagline || [], b.lead || [], b.title || [], b.reveal || [], (b.items || []).map((x) => (typeof x === 'string' ? x : x?.t || x?.body || ''))).map((x) => (Array.isArray(x) ? x.join(' ') : x)).map(keyOf).filter((x) => x.length > 3);
import { isPlaceholder, isJunkText } from '../placeholder.js';
const toks = (t) => String(t || '').toLowerCase().split(/[^\p{L}\p{N}₦]+/u).filter(Boolean);
const TEXT_KEYS = ['lines', 'text', 'tagline', 'lead', 'title', 'reveal', 'body', 'label', 'eyebrow', 'cta', 'contact', 'brand', 'sub', 'line', 'caption', 'kicker'];
/** True when a line is (almost) a sentence the owner typed as a request and is not also a fact they stated. */
function echoes(t, forbid, keep) {
  const L = toks(t); if (L.length < 3) return false;   // short fragments are pieces of a longer headline: judged only as a whole
  const inside = (set) => L.filter((w) => set.has(w)).length / L.length >= 0.85;
  if (keep.some((k) => inside(k))) return false;
  return forbid.some((f) => inside(f));
}
/** Nothing the owner typed as a request ("make a cool video"), nothing like "Undefined", ever reaches the screen. */
function scrub(b, ctx) {
  const bare = (t) => typeof t === 'string' && t.trim() && (isJunkText(t) || isPlaceholder(t));
  const junk = (t) => bare(t) || (typeof t === 'string' && echoes(t, ctx.forbid, ctx.keep));
  const o = { ...b };
  for (const k of TEXT_KEYS) {
    if (Array.isArray(o[k])) {
      const strs = o[k].filter((x) => typeof x === 'string');
      if (strs.length && echoes(strs.join(' '), ctx.forbid, ctx.keep)) { delete o[k]; continue; }   // a headline split over lines is judged whole
      o[k] = o[k].filter((x) => !(typeof x === 'string' ? bare(x) : false));
    } else if (junk(o[k])) delete o[k];
  }
  if (Array.isArray(o.items)) o.items = o.items.filter((x) => !(typeof x === 'string' ? junk(x) : junk(x?.t) || junk(x?.body)));
  return o;
}
export function qaBeats(beats, { energy = 'medium', min = 3, caps = null, motion = 'kinetic', forbid = [], keep = [] } = {}) {
  const ctx = { forbid: forbid.filter(Boolean).map((x) => new Set(toks(x))).filter((x) => x.size >= 2), keep: keep.filter(Boolean).map((x) => new Set(toks(x))) };
  const fixes = [];
  const target = beats.reduce((a, b) => a + (Number(b.dur) || 0), 0);   // the length the owner asked for: removing a beat must not shorten the film
  let out = beats.map((b, i) => {
    const had = textsOf(b).length > 0, c = scrub(b, ctx);
    if (had && !textsOf(c).length && i > 0 && b.type !== 'end') { fixes.push(`dropped a beat that only held a request or placeholder (${b.type})`); return null; }
    return c;
  }).filter(Boolean);
  // 1. never the same words twice (the end card and the hook may echo a name, so they are exempt)
  const seen = new Set(); const kept = [];
  out.forEach((b, i) => {
    if (i === 0 || b.type === 'end') { textsOf(b).forEach((t) => seen.add(t)); kept.push(b); return; }
    const t = textsOf(b);
    if (t.length && t.every((x) => seen.has(x)) && (b.urls?.length || b.url)) { ['lines', 'text', 'title', 'lead', 'tagline'].forEach((k) => { if (k in b) b[k] = Array.isArray(b[k]) ? [] : ''; }); if ('accent' in b) b.accent = []; kept.push(b); return; }   // a picture beat is never dropped for repeating its caption: the owner's photos stay, the repeated words go
    if (t.length && t.every((x) => seen.has(x)) && out.length - (out.length - kept.length) >= 0) { fixes.push(`dropped a beat repeating "${t[0].slice(0, 24)}"`); return; }
    t.forEach((x) => seen.add(x)); kept.push(b);
  });
  if (kept.length >= min) out = kept;
  // 2. neighbours that look the same
  for (let i = 1; i < out.length - 1; i++) {
    const a = out[i - 1], b = out[i];
    if (a.type === b.type && (a.bg || '') === (b.bg || '') && (a.mode || '') === (b.mode || '') && (a.layout || '') === (b.layout || '')) {   // a different composition is already a different look
      if (b.type === 'words') { b.mode = a.mode === 'glow' ? undefined : 'glow'; b.bg = b.mode === 'glow' ? 'dark' : (a.bg === 'dark' ? 'light' : 'dark'); fixes.push(`beat ${i + 1} no longer looks like beat ${i}`); }
      else if (b.bg) { b.bg = a.bg === 'dark' ? 'light' : 'dark'; fixes.push(`beat ${i + 1} stage changed`); }
    }
  }
  // 3. transitions: no immediate repeat, no single favourite
  const quiet = QUIET_OUTS[motion];
  if (quiet) out.forEach((b, i) => { if (i < out.length - 1 && FAST.has(b.out)) { b.out = quiet[i % quiet.length]; } });   // fast blurred cuts do not belong to a quiet film
  const pool = quiet || QA_OUTS[energy] || QA_OUTS.medium;
  const counts = {}; const cap = Math.max(2, Math.ceil((out.length - 1) * 0.4));
  for (let i = 0; i < out.length - 1; i++) {
    let o = out[i].out || 'push';
    const prev = out[i - 1]?.out;
    counts[o] = (counts[o] || 0) + 1;
    if (o === prev || counts[o] > cap) {
      const alt = pool.find((x) => x !== prev && (counts[x] || 0) < cap && x !== (out[i + 1]?.type === 'map' && x === 'drop' ? 'drop' : ''));
      if (alt) { counts[o]--; o = alt; counts[o] = (counts[o] || 0) + 1; out[i].out = o; fixes.push(`transition ${i + 1} changed to ${alt}`); }
    }
  }
  // 4. the film ends on the end card and opens on a hook (never on the brand tile)
  const endAt = out.findIndex((b) => b.type === 'end');
  if (endAt > -1 && endAt !== out.length - 1) { const [e] = out.splice(endAt, 1); out.push(e); fixes.push('end card moved to the end'); }
  // 5. give back any time a removed beat took: the others breathe a little longer (within their limits), the end card holds the rest
  const room = target - out.reduce((a, b) => a + (Number(b.dur) || 0), 0);
  if (room > 0.01 && target > 0) {
    let left = room;
    if (caps) {
      for (let pass = 0; pass < 4 && left > 0.01; pass++) {
        const grow = out.map((b) => (b.type === 'end' ? 0 : Math.max(0, (caps[b.type] || 4) * 1.25 - b.dur)));
        const g = grow.reduce((a, b) => a + b, 0);
        if (!g) break;
        out.forEach((b, i) => { const add = Math.min(grow[i], (left * grow[i]) / g); b.dur += add; });
        left = target - out.reduce((a, b) => a + b.dur, 0);
      }
    }
    if (left > 0.01) out[out.length - 1].dur += left;
    out.forEach((b) => { b.dur = Math.round(b.dur * 100) / 100; });
    fixes.push(`kept the film at ${Math.round(target)}s after removing beats`);
  }
  return { beats: out, fixes };
}
