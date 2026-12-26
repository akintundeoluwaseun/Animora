// Animora Audio V7 registry: one place that knows about the music library, the sound-effect library,
// and how to pick from each. Everything else in the app (the four engines' code generators, the sound
// mixer, the project routes) goes through this file instead of touching audio-manifest.json or the
// assets folders directly -- so adding more songs or sound effects later never means touching code here
// or anywhere downstream: drop files in assets/music-v7 / assets/sfx-v7, add their entries to
// audio-manifest.json, done.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const MUSIC_V7_DIR = path.join(ROOT, 'assets/music-v7');
export const SFX_V7_DIR = path.join(ROOT, 'assets/sfx-v7');

let manifest = null;
export function audioManifest() {
  if (!manifest) manifest = JSON.parse(readFileSync(path.join(ROOT, 'assets/audio-manifest.json'), 'utf8'));
  return manifest;
}

// ---------------------------------------------------------------------------
// Music selection. Adapted from the package's own select-music.mjs (same algorithm, same history
// contract), broadened to take more than one freeform signal: category AND mood AND energy AND style
// all get folded into one tag string, so a richer brief gives a sharper pick without the matcher itself
// needing to change. "Use the manifest and selection helper as the foundation. Expand their intelligence
// where necessary" -- this is that expansion.
// ---------------------------------------------------------------------------
const ALIASES = {
  saas: 'software', app: 'software', fintech: 'finance', cosmetics: 'beauty', perfume: 'beauty',
  restaurant: 'food', supermarket: 'retail', boutique: 'fashion', church: 'faith', education: 'school',
  fitness: 'sports', promo: 'sale', promotion: 'sale', realestate: 'property', corporate: 'business',
  party: 'event', cars: 'auto', skincare: 'beauty',
  // extra tags this app's own vocabulary produces that the original package didn't anticipate
  luxury: 'beauty', elegant: 'beauty', premium: 'beauty', calm: 'wellness', cinematic: 'property',
  warm: 'food', pulse: 'sale', bright: 'retail', tech: 'tech', gaming: 'gaming', wedding: 'wedding',
};

/** Pick a track. signals: free-text pieces (category, mood, energy, style, goal, ...) -- pass whatever
 * the caller actually has; unmatched or empty ones are ignored. seconds/history/random match the
 * package's own selectMusic contract (history newest-first, pass it back in on the next call). */
export function pickMusic({ signals = [], seconds, history = [], random = Math.random } = {}) {
  const m = audioManifest();
  if (!Number.isFinite(seconds) || seconds <= 0) seconds = 20;
  const capped = Math.min(30, seconds);
  const tagText = signals.filter(Boolean).join(' ').toLowerCase().replace(/real[ -]estate/g, 'realestate');
  const tags = tagText.split(/[^a-z]+/).filter(Boolean).map((t) => ALIASES[t] || t);
  const pool = Object.entries(m.music).flatMap(([id, files]) => {
    const duration = Object.keys(files).map(Number).filter((n) => n >= capped).sort((a, b) => a - b)[0];
    if (!duration) return [];
    const meta = m.tracks[id];
    return [{ id, duration, file: files[duration], title: meta.title, genre: meta.genre, match: meta.types.some((t) => tags.includes(t)) }];
  });
  const matches = pool.filter((t) => t.match);
  const eligible = matches.length ? matches : pool;
  if (!eligible.length) throw new Error('No suitable music files');
  const recent = [...new Set(history)].filter((id) => eligible.some((t) => t.id === id));
  const locked = recent.slice(0, Math.min(5, eligible.length - 1));
  const available = eligible.filter((t) => !locked.includes(t.id));
  const fresh = available.filter((t) => !recent.includes(t.id));
  const choices = fresh.length ? fresh : available;
  const pick = choices[Math.floor(random() * choices.length)];
  return {
    ...pick, seconds: capped, trimTo: capped,
    history: [pick.id, ...history.filter((id) => id !== pick.id)].slice(0, 100),
  };
}

/** The business-facing helper every engine's code generator calls instead of the old hardcoded
 * sound==='piano'|'soft' ternary. Returns the same { url, builtin? } shape the engines already expect
 * (plus `id`/`trimTo`/`history` for the caller to persist), or null for "no music". */
export function resolveMusic({ sound, ownUrl, signals = [], duration, history = [], random = Math.random }) {
  if (sound === 'own') return ownUrl ? { url: ownUrl } : null;
  if (sound === 'none' || sound === 'sfx') return null;
  // legacy explicit picks from before V7 (still resolvable: the files are kept for old projects' code_html)
  if (sound === 'piano' || sound === 'soft') return { url: `/music/${sound}.mp3`, builtin: sound };
  try {
    const picked = pickMusic({ signals, seconds: duration, history, random });
    return { url: `/music-v7/${path.basename(picked.file)}`, id: picked.id, trimTo: picked.trimTo, history: picked.history, title: picked.title };
  } catch (e) {
    console.warn('[audio] music pick failed, going silent:', e.message);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Sound-effect resolution. The browser-side runtimes (motion.js, cinema.js, pieces.js) each collect
// cues as { t, k, v } with k being a plain, human category name ("whoosh", "pop", ...) or an old-style
// alias ("thud", "ding", "swipe", ...). sfxMapScript() gives them, as a tiny inlined script, everything
// they need to turn that into one specific, already-resolved file and a correctly time-shifted cue --
// entirely in the browser, so the live preview and the final render always agree (they read the exact
// same window.__sfx). Node only ever reads the bank by the resolved file name afterwards.
// ---------------------------------------------------------------------------
let sfxMapCache = null;
export function sfxMap() {
  if (sfxMapCache) return sfxMapCache;
  const m = audioManifest();
  const sfx = {};
  for (const [cat, variants] of Object.entries(m.sfx)) {
    sfx[cat] = variants.map((v) => ({ f: path.basename(v.file, '.wav'), a: v.anchor_ms || 0 }));
  }
  sfxMapCache = { alias: { ...m.aliases, hit: 'impact', 'whoosh-low': 'whoosh', swish: 'whoosh', 'glitch-big': 'glitch', 'logo-glitch': 'glitch' }, sfx };
  return sfxMapCache;
}

/** A small <script> body (no tags) to splice right before any engine's own IIFE runs, so that
 * `window.ADFLASH_SFXMAP` is ready before the first `sfx(...)`/`ctx.sfx.push(...)` call needs it. */
export function sfxMapScript() {
  return `window.ADFLASH_SFXMAP=${JSON.stringify(sfxMap())};`;
}
