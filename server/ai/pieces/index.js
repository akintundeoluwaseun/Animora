// Animora Pieces engine: every video is "spelled" from the motion library (server/ai/motion/browser/pieces*.js).
// The business's facts decide WHICH pieces fit (photos -> photo shots, a price -> price burst, a date -> countdown,
// an address -> map pin ...). The seed (brand + Regenerate) decides HOW each one plays: variations, backgrounds,
// camera moves, transitions. So two businesses, or two presses of Regenerate, never get the same film.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { GSAP_CDN } from '../../engine/prompts.js';
import { lookFor, fontsUrl } from '../motion/looks.js';
import { geminiGenerate } from '../../engine/gemini.js';
import { config } from '../../config.js';
import { readdirSync } from 'node:fs';
import { buildRegistry } from './registry.js';
import { resolveMusic, sfxMapScript } from '../../engine/audio.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'motion', 'browser');
// 'pieces.js', 'atoms.js' and 'pieces2.js' must load first (every later file destructures window.PIECES /
// window.PIECE_UTILS from them); 'premium.js' needs those three; 'signature.js' needs all of the above.
// Everything else -- any file named pieces3.js, pieces4.js, ... pieces<N>.js -- is picked up automatically
// by scanning the folder, sorted by its number, so dropping in a new batch file never needs an edit here.
// This is what lets the scene library grow to 100, 500 or 1000 pieces without hand-maintaining a file list.
const FIXED_FIRST = ['pieces.js', 'atoms.js', 'pieces2.js', 'premium.js'];
const FIXED_LAST = ['signature.js'];
const discoverFiles = () => {
  const found = readdirSync(dir).filter((f) => /^pieces\d*\.js$/.test(f) && !FIXED_FIRST.includes(f));
  found.sort((a, b) => (Number(a.match(/\d+/)?.[0]) || 0) - (Number(b.match(/\d+/)?.[0]) || 0));
  return [...FIXED_FIRST, ...found, ...FIXED_LAST];
};
let RUNTIME = null;
const runtime = () => (RUNTIME ||= discoverFiles().map((f) => readFileSync(path.join(dir, f), 'utf8')).join('\n;\n'));
// every piece is already hand-tagged with its own family, energy ('calm'/'medium'/'high'), duration and
// (optionally) what content it requires, right in its own browser-side definition -- read straight out of
// the same source files the browser runs rather than kept as a second, hand-maintained list that could
// drift out of sync. A new piece dropped into any pieces*.js file is discovered, validated (it either has
// this metadata or it's silently invisible to the composer) and made eligible for selection with no edit
// anywhere else -- see registry.js.
let REGISTRY = null;
const registry = () => (REGISTRY ||= buildRegistry(runtime()));
const pieceEnergy = () => Object.fromEntries(registry().all.map((p) => [p.name, p.energy]));
export const PIECES_ASPECTS = ['9:16'];   // the library is laid out for vertical video; other sizes use the Motion engine
const SIZES = { '9:16': [1080, 1920], '4:5': [1080, 1350] };
// the eight signature templates (recipes live in motion/browser/signature.js); they work at every size
export const TEMPLATE_IDS = ['type-reactor', 'luxury-product', 'hud-tech', 'liquid-chrome', 'sports-hype', 'swiss-editorial', 'visualizer', 'cinematic-logo'];
const TPL_SIZES = { '9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350] };
export const isTemplateBrief = (brief) => TEMPLATE_IDS.includes(brief?.template);
// the authoritative duration for every piece now lives on the piece itself (registry.js reads it out of
// each piece's own `dur:` field); this table is kept only as a pre-registry fallback, never edited for new scenes.
const durOf = (name) => registry().dur(name) ?? DUR[name] ?? 3.8;
const DUR = {
  'open-depth': 3.8, 'open-sweep': 3.6, 'open-split': 3.4, 'open-shapes': 3.8, 'open-light': 3.8, 'open-glow': 3.8, 'open-grid': 3.6, 'open-burst': 3.6, 'open-paper': 3.8,
  title: 3.6, 'text-cascade': 3.2, 'text-slot': 4.2, 'text-marquee': 3.8, 'text-stack': 3.6, 'text-typewriter': 3.8, 'text-highlight': 3.4, 'text-split-color': 3.4, 'text-confetti': 3.2,
  'photo-depth': 3.8, 'photo-pop': 4.0, 'photo-split': 4.0, 'photo-phone': 4.2, 'photo-cinema': 4.0, 'photo-grid': 4.0, 'photo-reveal': 3.8, 'photo-frame': 4.0, 'photo-stack': 4.2,
  'info-price': 3.6, 'info-checks': 3.8, 'info-stat': 3.6, 'info-quote': 4.2, 'info-tiles': 3.8, 'info-countdown': 4.0, 'info-location': 3.8, 'info-chat': 4.4, 'info-compare': 3.8,
  'info-menu': 4.2, 'info-receipt': 4.2, 'info-tag': 3.6, 'info-calendar': 4.0, 'info-category': 3.6, 'info-call': 3.8, 'info-badges': 3.8, 'info-guarantee': 3.6, 'info-hours': 3.6, 'info-social': 3.4, 'info-delivery': 3.6, 'info-flash': 3.4,
  'end-particles': 4.2, 'end-press': 4.2, 'end-draw': 4.0, 'end-glass': 4.0, 'end-ticket': 4.2, 'end-card': 4.0, 'end-stamp': 4.0, 'end-sign': 4.2, 'end-receipt': 4.2, 'end-confetti': 4.2,
  'info-pin': 3.6, 'info-area': 3.6, 'info-faq': 3.8, 'info-whatsapp': 3.6,
  'open-flare': 3.6, 'open-mesh': 3.8, 'open-rings': 3.6, 'open-mono': 3.6, 'open-blocks': 3.6, 'open-stripes': 3.6, 'open-orbit': 3.8, 'open-warp': 3.6,
  'text-wave': 3.4, 'text-glitch': 3.2, 'text-mask': 3.4, 'text-bounce': 3.4, 'text-ribbon': 3.4, 'text-scramble': 3.6, 'text-flip': 3.4, 'text-underline': 3.4,
  'photo-tilt': 3.8, 'photo-parallax': 4.0, 'photo-mosaic': 3.8, 'photo-circle': 3.8, 'photo-duotone': 3.8, 'photo-swipe': 3.6, 'photo-polaroid': 4.0, 'photo-glow': 3.8, 'photo-variants': 4.2,
  'end-burst': 4.0, 'end-fold': 4.0, 'end-ripple': 4.0, 'end-neon': 4.0, 'end-wave': 4.0, 'end-grid': 4.0, 'end-flag': 4.0, 'end-orbit': 4.0,
};
// end-sign's neon-glow look assumes a dark backdrop (its sub-line is a fixed near-white) -- on a light or
// brand-colour background that would be unreadable, and a neon sign on a bright background makes no visual
// sense anyway, so it always gets the same neutral dark background photo-depth/photo-cinema/open-light/end-glass do.
const DARK_ONLY = new Set(['photo-depth', 'photo-cinema', 'open-light', 'end-glass', 'end-sign', 'end-neon']);
// these endings put the owner's phone number on screen (unlike end-particles/end-draw/end-stamp/end-confetti,
// which never show it) -- so when the owner gave a phone, only pick from this list.
const PHONE_ENDINGS = ['end-press', 'end-glass', 'end-ticket', 'end-card', 'end-sign', 'end-receipt', 'end-fold', 'end-neon'];
// endings that never show a phone -- fine for a business with no phone to show, or that gave none.
const NO_PHONE_ENDINGS = ['end-particles', 'end-draw', 'end-glass', 'end-stamp', 'end-confetti', 'end-burst', 'end-fold', 'end-ripple', 'end-neon', 'end-wave', 'end-grid', 'end-flag', 'end-orbit'];

export const isPieces = (html) => /window\.PIECES_FILM = /.test(String(html || ''));
export const readPieces = (html) => { const m = String(html || '').match(/window\.PIECES_FILM = (.*);\n/); try { return m ? JSON.parse(m[1]) : null; } catch { return null; } };
const esc = (s) => String(s).replace(/</g, '\\u003c');
// A hard slice(0, n) used to cut words in half mid-string (e.g. "Mango" -> "Mang") whenever an owner's
// text happened to land near the limit -- common across names, categories, features, products, CTAs,
// headlines... every field here. Now it backs off to the last whole word before the limit and marks the
// cut with an ellipsis, so no word is ever shown missing a letter.
const str = (v, n = 80) => {
  const s = v == null ? '' : String(v).replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const sp = cut.lastIndexOf(' ');
  return (sp > 0 ? cut.slice(0, sp) : cut).replace(/[.,;:!?-]+$/, '') + '…';
};
const hashStr = (t) => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const lum = (h) => { const n = parseInt(String(h || '#777777').slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const HEX = /^#[0-9a-f]{6}$/i;

// the facts a video may use, taken from the owner's answers (never invented)
function factsOf(plan = {}, brief = {}, assets = []) {
  const photoAssets = assets.filter((a) => (a.kind || 'image') === 'image' && a.role !== 'logo' && !/logo/i.test(a.name || ''));
  const photos = photoAssets.map((a) => a.url);
  // each photo's OWN real caption, when there is one -- the AI's actual look at that picture (its Gemini
  // `description`) or a name the owner actually typed for it -- never guessed from an unrelated typed
  // product list. Pairing photos with products by array position (what this used to do) assumes the owner
  // uploaded images in the same order they typed the product list, which is never guaranteed, and was the
  // cause of captions landing under the wrong photo (a Milo photo showing a "rice" label, etc).
  const genericPhotoName = /^(photo|image|img|picture|pic)\s*\d*$/i;
  const photoLabels = photoAssets.map((a) => str(a.description || (a.name && !genericPhotoName.test(a.name) ? a.name : ''), 34));
  const logoAsset = assets.find((a) => (a.kind || 'image') === 'image' && (a.role === 'logo' || /logo/i.test(a.name || '')));
  const logo = logoAsset?.url || null;
  // most real logos people upload are app-icon style -- a square tile with its own filled background,
  // not a transparent cutout mark -- so shrinking it into a round badge and floating it on more
  // background (what every piece below used to do unconditionally) frames a visible square-in-circle
  // seam. Only a logo the owner's own alpha channel says is transparent gets that treatment; anything
  // else keeps its own frame (object-fit: cover, no added background behind it).
  const logoTransparent = !!(logoAsset && (logoAsset.transparent ?? logoAsset.has_alpha));
  const name = str(brief.name || plan.business?.name || 'Your business', 40);
  const heads = [].concat(brief.headlines || [], brief.headline || []).map((h) => str(h, 60)).filter(Boolean);
  const features = [].concat(brief.features || []).map((f) => str(f, 34)).filter(Boolean).slice(0, 4);
  const products = [].concat(brief.products || []).map((p) => { const m = String(p).match(/^(.*?)[\s:–-]*((?:₦|N|NGN|\$)\s?[\d,.]+\s?[km]?)\s*$/i); return m ? { title: str(m[1], 34), price: m[2].replace(/^N(?=\d)/, '₦') } : { title: str(p, 34) }; });
  const priced = products.find((p) => p.price);
  const contact = str(brief.contact, 120), phone = (contact.match(/(\+?\d[\d\s-]{7,}\d)/) || [])[1] || '';
  // whatever's left of "contact" once the phone number is stripped out is the place, wherever it is — not just
  // Lagos/Abuja-area streets. The keyword list stays as a fallback for a plain phone number with no remainder.
  const remainder = contact.replace(phone, '').replace(/^[\s,·|-]+|[\s,·|-]+$/g, '');
  const placeRaw = brief.address || (remainder.length > 3 ? remainder : (contact.split(/[·|,]/).find((x) => /street|road|way|avenue|lagos|abuja|ibadan|lekki|ikeja|island|close|estate|plaza|mall|area/i.test(x)) || ''));
  // a business with more than one shop types them all into the one address field, one per line or split by
  // ";" -- each becomes its own stop instead of being squashed into a single run-on line. One plain address
  // (the overwhelmingly common case) still yields a single-entry list, so every other call site that only
  // ever reads `place` (the first one) keeps behaving exactly as before.
  const places = String(placeRaw || '').split(/\s*;\s*|\n+/).map((p) => str(p, 60)).filter(Boolean).slice(0, 4);
  const place = places[0] || '';
  return { name, mono: name.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter((w) => !/^(the|and|of)$/i.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'A', heads, features, products, priced, offer: str(brief.offer, 30), when: str(brief.when, 60), cta: str(brief.cta || [].concat(brief.ctas || [])[0] || 'Order now', 28), phone, place, places, photos, photoLabels, logo, logoTransparent, category: str(brief.category, 40), // `goal` is the owner's campaign objective ("sell more mangoes", "make a cool video") -- a signal for what
// kind of ad to build, never a line to print. It used to be the fallback for `sub` whenever a second
// headline was missing, so any freeform instruction typed there (rather than an actual second headline)
// got painted across several on-screen captions verbatim. `sub` now only ever holds real owner-written
// headline text; every call site already falls back further to `head`/`category` when it's empty.
sub: str(heads[1] || '', 90), goal: str(brief.goal, 90), testimonial: brief.testimonial, stat: brief.stat, hours: str(brief.hours, 60), social: str(brief.social, 40), delivery: str(brief.delivery, 70), urgency: str(brief.urgency, 40) };
}
const split2 = (t) => { const w = String(t).split(/\s+/); if (w.length < 3) return w.join(' '); const k = Math.ceil(w.length / 2); return w.slice(0, k).join(' ') + '|' + w.slice(k).join(' '); };
const withDeadline = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what} took longer than ${Math.round(ms / 1000)}s`)), ms))]);

/** The owner's raw words, turned into the kind of hook and selling copy a premium ad actually needs: a
 * relatable question a real customer would ask themselves ("Are you hungry?"), answered by naming what
 * this exact business lets them do ("Order food anywhere with this app") -- never a bare "download it"
 * line. Also a short tagline, and the feature notes rewritten as punchy 2-5 word benefit phrases. Gemini
 * only rephrases what the owner gave; it's told never to invent a fact. Off, or on any failure or timeout,
 * this returns null and every piece uses the owner's own words exactly as typed -- today's behaviour. */
async function writeHookCopy(f) {
  if (!config.useGemini || !(f.features.length || f.goal || f.category)) return null;
  try {
    const { text } = await withDeadline(geminiGenerate({
      system: 'You write the opening hook and short selling lines for a vertical video ad for a small business or app. Given its name, category, goal and raw feature notes, write JSON only: '
        + '{ "q": a short, relatable question a real customer would ask themselves, under 9 words -- e.g. for a food app "Are you hungry right now?", for a shop-tracking app "Still logging stock on paper?"; '
        + '"a": a short, confident answer naming what this business actually lets them do, under 12 words -- never a bare "download it" or "visit us" line; '
        + '"pitch": one short tagline for under the business name, under 7 words; '
        + '"features": the SAME NUMBER of items as the feature notes given, each rewritten as a punchy 2-5 word benefit phrase, same order, same facts. '
        + 'Never invent a price, rating, count or claim that was not given. Keep every real name, number or fact exactly as given.',
      messages: [{ role: 'user', text: `BUSINESS: ${JSON.stringify({ name: f.name, category: f.category, goal: f.goal || f.sub, features: f.features, offer: f.offer })}` }],
      temperature: 0.8, maxOutputTokens: 500, json: true, timeoutMs: 9000, thinking: 'low',
    }), 9000, 'The hook writer');
    const j = JSON.parse(String(text).match(/\{[\s\S]*\}/)[0]);
    const q = str(j.q, 60), a = str(j.a, 90), pitch = str(j.pitch, 44);
    const features = Array.isArray(j.features) ? j.features.map((x) => str(x, 34)).filter(Boolean) : [];
    if (!q || !a) return null;
    return { q, a, pitch: pitch || null, features: features.length === f.features.length ? features : null };
  } catch (e) { console.warn('[pieces] hook writer failed, using the owner\u2019s own words:', e.message); return null; }
}

/** Choose the pieces for this business and this seed, and fill each with the business's own words. */
export function composePieces({ facts: f, duration = 24, seed = 1, energy = 'medium', intensity = null, avoid = [] }) {
  const r = mulberry(seed);
  const ENERGY = pieceEnergy();
  // an owner who picked an explicit feel for the ad (not "auto") speaks louder than the colour look's own
  // default energy; map their four options onto the three tags every piece already carries.
  const fromIntensity = { elegant: 'calm', aggressive: 'high', mechanical: 'medium', fluid: 'medium' }[intensity];
  const targetEnergy = fromIntensity || energy;
  // how often each piece name turned up in this business's own recent videos (Regenerate presses and
  // earlier generations alike) -- so a piece that's shown up again and again gets steadily less likely to
  // win the draw, never flatly banned (a business with few eligible pieces for its facts, or the one piece
  // that's genuinely the best fit, can still land on it; it just has to keep winning the draw rather than
  // being handed the slot by default). This is on top of, not instead of, the energy weighting below.
  const repeatCount = {};
  for (const name of avoid) repeatCount[name] = (repeatCount[name] || 0) + 1;
  const repeatFactor = (name) => { const n = repeatCount[name] || 0; return n ? Math.max(0.12, 1 / (1 + n)) : 1; };
  // every option can still be drawn -- this never narrows the variety -- a candidate tagged the business's
  // own target energy is just twice as likely to win the draw, and one tagged the opposite energy half as
  // likely; when the target is 'medium' (the common, no-strong-opinion case) every weight is neutral, so
  // this behaves exactly as before. Untagged entries (a bare string with no piece behind it) stay neutral too.
  const weightOf = (name) => { const e = ENERGY[name]; const base = (!e || e === 'medium' || targetEnergy === 'medium') ? 1 : (e === targetEnergy ? 2 : 0.5); return base * repeatFactor(name); };
  const pick = (a) => {
    const w = a.map((o) => weightOf(typeof o === 'string' ? o : o.piece));
    let x = r() * w.reduce((s, v) => s + v, 0);
    for (let i = 0; i < a.length; i++) { x -= w[i]; if (x <= 0) return a[i]; }
    return a[a.length - 1];
  };
  // a small, separate weighted draw with its own explicit weights (not tied to any piece's energy tag) --
  // used below to choose the shape of the film itself, not which piece fills a slot.
  const pickWeighted = (opts) => {
    let x = r() * opts.reduce((s, o) => s + o.w, 0);
    for (const o of opts) { x -= o.w; if (x <= 0) return o.id; }
    return opts[opts.length - 1].id;
  };
  // names of any registered piece of this family that ISN'T already in one of the hand-written lists below
  // and whose `requires` (if it declared any) are satisfied by this business's facts -- a scene dropped into
  // any pieces*.js file with the right family/requires shows up here with no edit to this function.
  const REG = registry();
  const autoNames = (family, already, reqOk = () => true) => REG.eligible(family, f, already).filter((p) => reqOk(p.requires)).map((p) => p.name);
  const head = f.heads[0] || f.name, key = String(head).split(/\s+/).sort((a, b) => b.length - a.length)[0] || '';
  const words = (f.features.length ? f.features : f.products.map((p) => p.title)).map((w) => w.split(/\s+/).slice(0, 2).join(' ')).slice(0, 3);
  const norm = (s) => String(s || '').toLowerCase().replace(/\|/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const scenes = [];
  // every opener gets an equal shot — a style listed twice would quietly win the draw twice as often
  const knownOpeners = ['open-depth', 'open-sweep', 'open-split', 'open-shapes', 'open-light', 'open-glow', 'open-grid', 'open-burst', 'open-paper', 'title',
    'open-flare', 'open-mesh', 'open-rings', 'open-mono', 'open-blocks', 'open-stripes', 'open-orbit', 'open-warp'];
  const autoOpeners = autoNames('opener', knownOpeners);
  const opener = pick([...knownOpeners, ...autoOpeners]);
  const plainOpeners = new Set(['open-sweep', 'open-shapes', 'open-light', 'open-glow', 'open-grid', 'open-burst',
    'open-flare', 'open-mesh', 'open-rings', 'open-mono', 'open-blocks', 'open-stripes', 'open-orbit', 'open-warp', ...autoOpeners]);
  scenes.push({ piece: opener, data: plainOpeners.has(opener) ? { headline: f.name, sub: f.category || f.sub } : opener === 'open-split' ? { headline: (words[0] || f.name) + '|' + (words[1] || ''), sub: f.name } : opener === 'open-depth' ? { headline: split2(head), words: f.features, sub: f.name } : opener === 'open-paper' ? { headline: f.name, sub: f.category || f.sub, kicker: f.category } : { kicker: f.category || f.name, headline: split2(head), key, sub: f.sub } });
  // every headline/word already on screen, so a scene picked later can check before repeating one verbatim
  const used = new Set([norm(scenes[0].data.headline)]);
  const middle = [];
  f.photos.slice(0, 2).forEach((img, i) => {
    // 'photo-phone' stages the product inside a generic app screen with a fake content feed below it — it
    // reads as "this business has an app", which is false for the ordinary food/retail/service business this
    // engine mostly serves, and the feed rows are decorative placeholders with no real content either way.
    // with a second photo in hand, a scene can show both at once (grid / stacked deck) instead of just
    // the one picture alone -- real extra variety for a business that sent in more than one shot.
    const newPhotos = ['photo-tilt', 'photo-parallax', 'photo-mosaic', 'photo-circle', 'photo-duotone', 'photo-swipe', 'photo-polaroid', 'photo-glow'];
    const knownPhotos = i ? (f.photos.length >= 2 ? ['photo-pop', 'photo-split', 'photo-grid', 'photo-stack', ...newPhotos] : ['photo-pop', 'photo-split', ...newPhotos]) : ['photo-depth', 'photo-cinema', 'photo-pop', 'photo-reveal', 'photo-frame', ...newPhotos];
    const pool = [...knownPhotos, ...autoNames('photo', knownPhotos, (req) => !req?.photosMin || f.photos.length >= req.photosMin)];
    const dataFor = (p) => p === 'photo-depth' ? { img, tag: f.category || f.name, headline: f.sub || head } : p === 'photo-pop' ? { img, callouts: [f.features[0], f.features[1], f.priced ? `${f.priced.title} ${f.priced.price}` : f.features[2]].filter(Boolean) } : p === 'photo-split' ? { img, headline: head } : p === 'photo-phone' ? { img, headline: head, title: f.name, subtitle: f.category, price: f.priced?.price || '', cta: f.cta.split(' ')[0] } : p === 'photo-reveal' ? { img, headline: f.sub || head } : p === 'photo-frame' ? { img, caption: f.sub || head } : (p === 'photo-grid' || p === 'photo-stack') ? { img: f.photos[0], img2: f.photos[1], headline: f.sub || head } : { img, kicker: f.category, headline: head };
    // prefer a piece whose headline text isn't already on screen; 'photo-pop' never repeats text, so it's always a safe fallback
    const fresh = pool.filter((p) => { const h = norm(dataFor(p).headline); return !h || !used.has(h); });
    const p = pick(fresh.length ? fresh : ['photo-pop']);
    const data = dataFor(p); if (data.headline) used.add(norm(data.headline));
    middle.push({ piece: p, data, pri: 2 });
  });
  // 3+ photos is a business showing off a *range*, not just extra shots of one thing -- a perfume seller's
  // different scents, a shop's different colourways. The pair above only ever touches the first two, so a
  // business that sent more than that still had the rest go completely unused; this scene is additive and
  // puts every one of them (up to 6) on screen at once, labelled with each photo's OWN real caption --
  // never a product-list name guessed by matching array position, which has no guaranteed relationship to
  // which photo is which (that's what put a "rice" label under a Milo photo and vice versa).
  if (f.photos.length >= 3) {
    const photos = f.photos.slice(0, 6);
    const labels = f.photoLabels.slice(0, 6);
    middle.push({ piece: 'photo-variants', data: { photos, labels: labels.some(Boolean) ? labels : null, kicker: 'More to choose from', headline: f.sub || head }, pri: 4 });
  }
  if (f.offer || f.priced) {
    // a real figure to show -- an actual price, or an offer that itself contains a number ("50% off").
    // Without one ("Free forever", "Buy more, save more"), there's no digit to animate, so info-price
    // (an odometer that counts up to a number) is skipped entirely rather than fed nothing and falling
    // back to a made-up price -- the offer's own words become the headline instead.
    const hasFigure = /\d/.test(f.offer || '') || !!f.priced;
    const label = hasFigure ? (f.offer && !/\d/.test(f.offer) ? f.offer : f.priced?.title || 'Now') : 'Good news';
    const price = hasFigure ? (/\d/.test(f.offer) ? f.offer : f.priced?.price) : f.offer;
    const opts = [{ piece: 'info-tag', data: { label, price, cta: f.cta } }];
    if (hasFigure) opts.push({ piece: 'info-price', kind: 'brand', data: { label, old: '', price, note: f.priced && /\d/.test(f.offer) ? f.priced.title : '' } });
    opts.push(...autoNames('info', ['info-tag', 'info-price'], (req) => req?.price).map((piece) => ({ piece, data: { label, price, cta: f.cta } })));
    middle.push({ ...pick(opts), pri: 5 });
  }
  if (f.when) middle.push({ ...pick([{ piece: 'info-countdown', data: { kicker: 'Coming up', date: f.when, days: 3, hours: 12, mins: 45 } }, { piece: 'info-calendar', data: { kicker: 'Coming up', sub: f.when, month: f.category || f.name } }]), pri: 5 });
  // a real review and a real number the owner can stand behind — never written by us, only ever shown
  // when the owner actually typed one in, so the ad never claims a review or a stat that doesn't exist.
  // Both are rare, hard-won facts -- when duration is tight, these should be among the last things trimmed.
  if (f.testimonial) middle.push({ piece: 'info-quote', data: { quote: f.testimonial.quote, name: f.testimonial.name || f.name, role: f.testimonial.role }, pri: 5 });
  if (f.stat) middle.push({ piece: 'info-stat', data: { value: f.stat.value, suffix: f.stat.suffix, label: f.stat.label }, pri: 5 });
  // the same four other optional facts: only ever shown if the owner actually typed them in.
  if (f.hours) middle.push({ piece: 'info-hours', data: { kicker: "Today's hours", hours: f.hours }, pri: 2 });
  // "Follow us" only fits an actual handle (@name) -- a plain domain (a website the owner gave) reads oddly
  // under that word, so it gets its own, correct invitation instead.
  if (f.social) {
    const clean = f.social.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');
    const isUrl = /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(clean) && !clean.startsWith('@');
    middle.push({ piece: 'info-social', data: { kicker: isUrl ? 'Visit us online' : 'Follow us', handle: clean }, pri: 2 });
  }
  if (f.delivery) middle.push({ piece: 'info-delivery', data: { text: f.delivery }, pri: 2 });
  if (f.urgency) middle.push({ piece: 'info-flash', data: { text: f.urgency }, pri: 2 });
  if (f.features.length >= 3) {
    const knownChecks = ['info-checks', 'info-tiles', 'info-badges', 'info-guarantee'];
    const opts = [{ piece: 'info-checks', data: { headline: `Why ${f.name}`, items: f.features } }, { piece: 'info-tiles', data: { headline: `${f.name} gives you`, items: f.features } }, { piece: 'info-badges', data: { headline: `Why ${f.name}`, items: f.features } }, { piece: 'info-guarantee', data: { text: f.features[0], name: f.name } },
      ...autoNames('info', knownChecks, (req) => req?.featuresMin && f.features.length >= req.featuresMin).map((piece) => ({ piece, data: { headline: `Why ${f.name}`, items: f.features } }))];
    middle.push({ ...pick(opts), pri: 4 });
  }
  if (f.category) middle.push({ piece: 'info-category', data: { name: f.name, category: f.category, sub: f.sub }, pri: 2 });
  // 2+ priced items read well as a menu or a receipt -- a different way to show the same product list.
  if (f.products.filter((p) => p.price).length >= 2) { const items = f.products.filter((p) => p.price).slice(0, 4); middle.push({ ...pick([{ piece: 'info-menu', data: { kicker: f.category || 'Menu', items } }, { piece: 'info-receipt', data: { name: f.name, category: f.category, items, total: f.priced?.price || items[items.length - 1].price } }]), pri: 4 }); }
  if (words.length >= 2) middle.push({ ...pick([
    { piece: 'text-slot', data: { lead: 'Always', words } },
    { piece: 'text-stack', data: { word: (f.name.split(/\s+/)[0].length >= 3 ? f.name.split(/\s+/)[0] : words[0]), tag: f.category || f.name } },
    { piece: 'text-marquee', data: { words: words.map((w) => w.toUpperCase()), brand: f.name } },
    { piece: 'text-cascade', data: { headline: split2(f.heads[1] || head), key, sub: f.sub } },
    { piece: 'text-typewriter', data: { headline: split2(head) } },
    { piece: 'text-highlight', data: { headline: split2(head), key } },
    { piece: 'text-split-color', data: { headline: (words[0] || f.name) + '|' + (words[1] || f.category || '') } },
    { piece: 'text-confetti', data: { word: words[0] || f.name, tag: f.category } },
    { piece: 'text-wave', data: { headline: split2(head), sub: f.sub } },
    { piece: 'text-glitch', data: { headline: split2(head), key } },
    { piece: 'text-mask', data: { headline: split2(f.heads[1] || head), sub: f.sub } },
    { piece: 'text-bounce', data: { headline: split2(head) } },
    { piece: 'text-ribbon', data: { word: words[0] || f.name, tag: f.category || f.sub } },
    { piece: 'text-scramble', data: { headline: split2(head), key } },
    { piece: 'text-flip', data: { headline: split2(head), sub: f.sub } },
    { piece: 'text-underline', data: { headline: split2(head), key } },
    ...autoNames('text', ['title', 'text-slot', 'text-stack', 'text-marquee', 'text-cascade', 'text-typewriter', 'text-highlight', 'text-split-color', 'text-confetti', 'text-wave', 'text-glitch', 'text-mask', 'text-bounce', 'text-ribbon', 'text-scramble', 'text-flip', 'text-underline'])
      .map((piece) => ({ piece, data: { headline: split2(head), sub: f.sub, key } })),
  ]), pri: 2 });
  // "how do I actually reach you" is three separate questions, not one slot to split between them — a
  // business can answer all three in the same film. Each still gets more than one look: a map pin isn't
  // the only way to show a place, a dial pad isn't the only way to show a phone number, and a business
  // with no address or phone at all still gets a chance to answer the question every real customer asks
  // in the DMs ("is this available", "how much") before they ever call.
  {
    // The AI hook writer's question is a real selling pitch ("Are you hungry? Order food anywhere with
    // this app.") -- miles ahead of a generic price/free question, so it takes this slot whenever it wrote
    // one. A "how much" question only makes sense when there's an actual price to quote -- a business that
    // advertises itself as free (an app, say) gets asked something a free thing is actually asked.
    const isFree = /\bfree\b/i.test(f.offer || '');
    // only ask "how much" when there's an actual price (or a free/offer line) to answer it with --
    // with none of those, falling through to a price question still left the answer as just the bare
    // CTA ("How much for video creation software? / Open Animora"), a non-answer. A question the CTA
    // itself answers keeps every branch coherent, whatever facts the business did or didn't supply.
    const q2 = f.hook?.q || (f.priced ? `How much is the ${f.priced.title.toLowerCase()}?`
      : f.products[0] ? `How much is the ${f.products[0].title.toLowerCase()}?`
      : isFree ? 'Is it really free?'
      : f.offer ? 'How do I get started?'
      : `Want to see ${f.name} in action?`);
    const a = f.hook?.a || (f.priced ? `${f.priced.price} only — ${f.cta}` : isFree ? `Yes, 100% free — ${f.cta}` : f.cta);
    middle.push({ ...pick([
      { piece: 'info-chat', data: { brand: f.name, q1: `Hi, is this ${f.name}?`, q2, a } },
      { piece: 'info-faq', data: { q: q2, a } },
    ]), pri: 3 });
    if (f.place) middle.push({ ...pick([
      // only info-location is a real map -- the one piece that can show every shop at once -- so it's the
      // only one handed the full list; info-pin/info-area are single-spot looks and keep showing the first.
      { piece: 'info-location', data: { kicker: 'Find us', place: f.place, places: f.places, hours: '' } },
      { piece: 'info-pin', data: { place: f.place, category: f.category } },
      { piece: 'info-area', data: { place: f.place, category: f.category } },
    ]), pri: 3 });
    if (f.phone) middle.push({ ...pick([
      { piece: 'info-call', data: { kicker: f.cta, phone: f.phone, name: f.name } },
      { piece: 'info-whatsapp', data: { phone: f.phone, cta: f.cta } },
    ]), pri: 3 });
  }
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  // the business's photo, its offer and its date always make the cut; the rest come in a different order each time
  const must = middle.filter((m, i) => (m.piece.startsWith('photo') && middle.findIndex((x) => x.piece.startsWith('photo')) === i) || m.piece === 'info-price' || m.piece === 'info-tag' || m.piece === 'info-countdown' || m.piece === 'info-calendar');
  // the trim loop below fills left-to-right and simply stops once duration runs out, so whatever order the
  // non-must scenes land in decides which facts actually survive a short video. A real testimonial or stat,
  // a style gallery, a 3+-feature rundown -- rare, hard-won content -- used to have exactly the same odds of
  // being cut as a filler word scene, purely by chance of the shuffle. Ranking by the `pri` every scene was
  // tagged with above (shuffled within each tier, so it's still a different order every time) means the
  // business's strongest real facts are the last thing to go, not a coin flip.
  const rest = middle.filter((m) => !must.includes(m));
  const tiers = {};
  for (const m of rest) (tiers[m.pri || 1] ||= []).push(m);
  const ranked = Object.keys(tiers).map(Number).sort((a, b) => b - a).flatMap((k) => shuffle(tiers[k]));
  middle.splice(0, middle.length, ...must, ...ranked);
  // end-particles and end-draw never show a phone number, whatever data they're given (see their renderers) —
  // so when the owner gave a phone, only use an ending that actually puts it on screen. An ad that never
  // tells someone how to reach the business has failed at the one job it had. Of those, only end-glass has
  // a logo badge (added alongside this fix) — so when the owner also gave a logo, that's the one to use;
  // otherwise either works.
  // end-glass is the only ending with a logo badge, so when the owner gave a logo, use that one; otherwise
  // pick from whichever endings fit (ones that show a phone number if the owner gave one, since an ad that
  // never says how to reach the business has failed at the one job it had).
  const REG2 = registry();
  const autoEndings = (known) => REG2.eligible('ending', f, known).filter((p) => f.phone ? true : !p.requires?.phone).map((p) => p.name);
  const ending = f.logo ? 'end-glass' : pick([...(f.phone ? PHONE_ENDINGS : NO_PHONE_ENDINGS), ...autoEndings(f.phone ? PHONE_ENDINGS : NO_PHONE_ENDINGS)]);
  const endData = {
    'end-press': { headline: f.sub ? f.sub.split('.')[0] + '.' : head, cta: f.cta, phone: f.phone, where: [f.name, f.place].filter(Boolean).join(' · ') },
    'end-glass': { name: f.name, line: f.sub || head, cta: f.cta, phone: f.phone, logo: f.logo, logoTransparent: f.logoTransparent },
    'end-particles': { mono: f.mono, name: f.name, tagline: f.place || f.category, logo: f.logo, logoTransparent: f.logoTransparent },
    'end-draw': { mono: f.mono, name: f.name, tagline: f.place || f.category },
    'end-ticket': { name: f.name, cta: f.cta, phone: f.phone },
    'end-card': { name: f.name, category: f.category, phone: f.phone, place: f.place },
    'end-stamp': { mono: f.mono, name: f.name, cta: f.cta },
    'end-sign': { cta: f.cta, phone: f.phone, name: f.name },
    'end-receipt': { name: f.name, where: [f.place, f.category].filter(Boolean).join(' · '), cta: f.cta || 'Thank you for your order', phone: f.phone },
    'end-confetti': { name: f.name, cta: f.cta },
    'end-burst': { name: f.name, cta: f.cta },
    'end-fold': { name: f.name, cta: f.cta, phone: f.phone },
    'end-ripple': { name: f.name, cta: f.cta },
    'end-neon': { name: f.name, cta: f.cta, phone: f.phone },
    'end-wave': { name: f.name, cta: f.cta },
    'end-grid': { name: f.name, cta: f.cta },
    'end-flag': { name: f.name, cta: f.cta },
    'end-orbit': { name: f.name, cta: f.cta },
  };
  const end = { piece: ending, data: endData[ending] || { name: f.name, cta: f.cta, phone: f.phone, where: [f.name, f.place].filter(Boolean).join(' \u00b7 ') } };
  // fit the length: keep the opener and the ending, take as many middle scenes as the duration allows
  let total = durOf(opener) + durOf(ending); const keep = [];
  for (const m of middle) { if (total + durOf(m.piece) > duration + 0.5) continue; keep.push(m); total += durOf(m.piece); }
  // keep's other middle pieces (info-price, text-slot, etc.) carry their own text, not a repeat of `head` —
  // only re-seed `used` from them where they do echo a headline, so filling doesn't re-show that either
  for (const m of keep) { if (m.data.headline) used.add(norm(m.data.headline)); }
  // Filling leftover time must never put the same headline on screen twice — a one-headline business still
  // deserves a film that doesn't visibly repeat itself. Only add a filler scene with fresh text; once nothing
  // fresh is left, stop filling rather than loop the same words.
  while (total < duration - 3) {
    const candidates = [
      { piece: 'title', data: { kicker: f.name, headline: split2(f.heads[keep.length % Math.max(1, f.heads.length)] || head), key, sub: '' } },
      { piece: 'text-cascade', data: { headline: split2(head), key, sub: f.sub } },
      { piece: 'text-stack', data: { word: (f.name.split(/\s+/)[0].length >= 3 ? f.name.split(/\s+/)[0] : (words[0] || f.name)), tag: f.category || f.sub || f.name } },
      { piece: 'text-wave', data: { headline: split2(f.heads[(keep.length + 1) % Math.max(1, f.heads.length)] || head), sub: f.sub } },
      { piece: 'text-flip', data: { headline: split2(head), sub: f.category } },
      { piece: 'text-mask', data: { headline: split2(head), sub: f.sub } },
    ].filter((c) => !used.has(norm(c.data.headline || c.data.word)));
    if (!candidates.length) break;
    const t = pick(candidates);
    used.add(norm(t.data.headline || t.data.word));
    keep.push(t); total += durOf(t.piece);
  }
  // ---- the shape of the film itself, not just what fills it ----
  // A strong, question-led hook (the AI hook writer wrote one, or there's a real testimonial) often lands
  // better leading with that hook and saving the formal brand card for a quick reminder mid-film -- the way
  // a lot of real short-form ads are cut -- rather than always opening on a title card. A longer film can
  // also afford a brief second brand touch just before the ending, so the name isn't only seen once at
  // minute zero and once at the very end. Every shape still tells the SAME facts in the SAME scenes --
  // only their order changes, and "bookend" repeats one of them once more -- never what gets told.
  const hasHook = !!(f.hook?.q || f.testimonial);
  const coldOpenPick = keep.find((m) => ['info-chat', 'info-faq', 'info-quote'].includes(m.piece)) || keep.find((m) => m.piece.startsWith('photo-'));
  const bookendRoom = total + durOf(opener) <= duration + 1.5;
  const structure = pickWeighted([
    { id: 'classic', w: 3 },
    { id: 'cold-open', w: coldOpenPick ? (hasHook ? 3 : 1.3) : 0 },
    { id: 'bookend', w: bookendRoom ? 1.6 : 0 },
  ]);
  const shuffled = shuffle(keep);
  let scenesOut;
  if (structure === 'cold-open' && coldOpenPick) {
    const rest = shuffled.filter((m) => m !== coldOpenPick);
    // the formal brand card still shows up -- just partway through instead of first -- never last before the ending
    const at = Math.min(rest.length, Math.max(1, Math.round(rest.length / 3)));
    scenesOut = [coldOpenPick, ...rest.slice(0, at), scenes[0], ...rest.slice(at), end];
  } else if (structure === 'bookend') {
    scenesOut = [scenes[0], ...shuffled, { ...scenes[0], data: { ...scenes[0].data } }, end];
  } else {
    scenesOut = [scenes[0], ...shuffled, end];
  }
  return { scenes: scenesOut, energy };
}

// How many of this business's own past videos to look back at for anti-repetition. Each one contributes
// its scene list; older ones are allowed (they still count against a piece that keeps coming back), but
// there's no value in parsing the whole history once a business has made many videos.
const HISTORY_DEPTH = 5;
export async function piecesFilm({ plan = {}, brief = {}, assets = [], style = null, themeColors = {}, salt = '', previousVersions = [] }) {
  if (isTemplateBrief(brief)) return templateFilm({ plan, brief, assets, themeColors, salt });
  const aspect = SIZES[plan.aspect_ratio] ? plan.aspect_ratio : '9:16', [W, H] = SIZES[aspect];
  const look0 = lookFor(style?.slug || style?.palette?.theme || '', { ...(style?.palette || {}), ...themeColors });
  const colors = { ...themeColors, ...(plan.style?.colors || {}) };
  const A = HEX.test(colors.primary || '') ? colors.primary : HEX.test(style?.palette?.primary || '') ? style.palette.primary : '#5B4BFF';
  const A2 = HEX.test(look0.accent2 || '') ? look0.accent2 : HEX.test(colors.secondary || '') ? colors.secondary : '#FFC93C';
  const q = (f) => `'${f}', 'Inter', system-ui, sans-serif`;
  const look = { display: q(look0.display || 'Inter'), dw: look0.dw || 800, ui: q(look0.ui || 'Inter'), upper: !!look0.upper, A, A2, dark: look0.theme !== 'light', bg: HEX.test(look0.bg || '') && lum(look0.bg) < 0.2 ? look0.bg : '#0E0D12', bgLight: HEX.test(look0.bg || '') && lum(look0.bg) > 0.6 ? look0.bg : '#F4F3F8' };
  const facts = factsOf(plan, brief, assets);
  // a business's raw form answers ("Auto-categorize transactions", "Track spending") make a fine engine
  // input but a flat ad -- when the AI is on, it writes a real hook and punchier lines from those same
  // facts; off or on any failure, every piece falls straight back to the facts exactly as typed above.
  const hook = await writeHookCopy(facts);
  if (hook) { facts.hook = { q: hook.q, a: hook.a }; if (hook.pitch) facts.sub = hook.pitch; if (hook.features) facts.features = hook.features; }
  const seed = hashStr(`${facts.name}|${salt}`) % 2147483647 || 7;
  const duration = Math.max(10, Math.round(Number(plan.duration_seconds) || 24));
  // which pieces this same business's own recent videos already used, most-recent-first, so a fresh
  // generation or a Regenerate press leans away from repeating the same opener/ending/text piece yet again.
  const avoid = previousVersions.slice(-HISTORY_DEPTH).filter(isPieces).flatMap((h) => (readPieces(h)?.scenes || []).map((s) => s.piece));
  const comp = composePieces({ facts, duration, seed, energy: look0.energy || 'medium', intensity: brief.intensity, avoid });
  const r = mulberry(seed + 99), kinds = look.dark ? ['dark', 'dark', 'brand', 'light'] : ['light', 'light', 'brand', 'dark'];
  comp.scenes.forEach((s, i) => { if (!s.kind) s.kind = DARK_ONLY.has(s.piece) ? 'dark' : i === 0 ? (look.dark ? 'dark' : 'light') : kinds[Math.floor(r() * kinds.length)]; if (s.kind === 'light' && lum(A) > 0.4) s.kind = 'dark'; });
  const sound = plan.sound || (plan.sfx === false ? 'none' : 'sfx');
  const music = resolveMusic({
    sound, ownUrl: plan.music_url, duration,
    signals: [plan.business?.category, facts.category, brief.intensity, comp.energy === 'high' ? 'energetic sale' : comp.energy === 'calm' ? 'calm elegant' : ''],
    history: plan.musicHistory || [],
  });
  const cfg = { W, H, seed, look, energy: comp.energy, scenes: comp.scenes, sound: 'on', brand: facts.name, logo: facts.logo };
  return { html: piecesHtml(cfg, music), data: cfg };
}

/** A signature template film: the recipe is fixed by the template, the words, colours, size, length and mood by the owner. */
export function templateFilm({ plan = {}, brief = {}, assets = [], themeColors = {}, salt = '' }) {
  const aspect = TPL_SIZES[plan.aspect_ratio] ? plan.aspect_ratio : '9:16', [W, H] = TPL_SIZES[aspect];
  const f = factsOf(plan, brief, assets);
  const seed = hashStr(`${f.name}|${brief.template}|${salt}`) % 2147483647 || 7;
  const want = Number(plan.duration_seconds || brief.duration) || 15, duration = [6, 15, 30].reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
  // the owner's own colours win; otherwise the template keeps its house colours
  const own = { ...(brief.colorMode && brief.colorMode !== 'style' ? brief.colors || {} : {}), ...(plan.style?.colors && brief.colorMode && brief.colorMode !== 'style' ? plan.style.colors : {}) };
  const colors = HEX.test(own.primary || '') ? { A: own.primary, A2: HEX.test(own.secondary || '') ? own.secondary : undefined } : undefined;
  const head = f.heads[0] || f.name;
  const fields = { brand: f.name, headline: split2(head), sub: f.sub || f.category, cta: f.cta, points: (f.features.length ? f.features : f.products.map((p) => p.title)).slice(0, 4), words: (f.features.length ? f.features : [f.category || f.name]).map((w) => w.split(/\s+/)[0]).slice(0, 3), img: f.photos[0] || '', logo: f.logo || '', logoTransparent: f.logoTransparent, mono: f.mono, date: f.when, place: f.place, contact: f.phone || f.place };
  const sound = plan.sound || (plan.sfx === false ? 'none' : 'sfx');
  const music = resolveMusic({
    sound, ownUrl: plan.music_url, duration,
    signals: [plan.business?.category, f.category, brief.template, brief.intensity === 'aggressive' ? 'energetic' : brief.intensity === 'elegant' ? 'elegant luxury' : ''],
    history: plan.musicHistory || [],
  });
  // sound effects are always on, so this template's own sound profile ('ambient'/'cinematic'/'beat')
  // is never forced to 'none' here -- 'none' (the user's "no sound") only ever means "no music",
  // which resolveMusic already handles above
  const template = { template: brief.template, W, H, seed, duration, intensity: brief.intensity === 'auto' ? undefined : brief.intensity, sound: brief.soundStyle, quality: brief.quality || 'premium', colors, fields };
  const cfg = { W, H, seed, template, brand: f.name, sound: 'on', look: { display: TPL_FONTS[brief.template][0], ui: TPL_FONTS[brief.template][1], A: colors?.A || '', A2: colors?.A2 || '', dark: true } };
  return { html: piecesHtml(cfg, music), data: cfg };
}
const TPL_FONTS = { 'type-reactor': ["'Anton'", "'Inter'"], 'luxury-product': ["'Playfair Display'", "'DM Sans'"], 'hud-tech': ["'Orbitron'", "'Space Grotesk'"], 'liquid-chrome': ["'Syne'", "'Inter'"], 'sports-hype': ["'Oswald'", "'Inter'"], 'swiss-editorial': ["'Archivo Black'", "'Inter'"], visualizer: ["'Unbounded'", "'Inter'"], 'cinematic-logo': ["'Cinzel'", "'Inter'"] };

export function piecesHtml(cfg, music = null) {
  const fams = [cfg.look.display, cfg.look.ui].map((f) => String(f).split("'")[1]).filter(Boolean);
  const fontLink = fontsUrl(fams) || `https://fonts.googleapis.com/css2?${fams.map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700;800`).join('&')}&display=block`;
  const est = cfg.template ? cfg.template.duration : Math.round(cfg.scenes.reduce((a, s) => a + durOf(s.piece), 0) * 0.95);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="adflash" content="width=${cfg.W},height=${cfg.H},duration=${est},fps=30,engine=pieces-v1">
<title>${String(cfg.brand || 'Animora video').replace(/[<>&]/g, '')}</title>
<link href="${fontLink.replace(/&/g, '&amp;')}" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0;padding:0}html,body{width:${cfg.W}px;height:${cfg.H}px;overflow:hidden;background:#000;-webkit-font-smoothing:antialiased}</style>
</head>
<body>
<div id="stage"></div>
<script src="${GSAP_CDN}/gsap.min.js"></script>
<script>
window.PIECES_FILM = ${esc(JSON.stringify(cfg))};
window.ADFLASH_DATA = ${esc(JSON.stringify({ music }))};
${sfxMapScript()}
</script>
<script>
${runtime()}
</script>
<script>
(function(){ var F = window.PIECES_FILM, fams = ${JSON.stringify(fams)};
  var load = document.fonts && document.fonts.load ? Promise.all(fams.flatMap(function(f){ return ['400','600','700','800'].map(function(w){ return document.fonts.load(w + ' 80px "' + f + '"').catch(function(){}); }); })) : Promise.resolve();
  Promise.race([load, new Promise(function(r){ setTimeout(r, 4000); })]).then(function(){ if (F.template) TEMPLATE_FILM(F.template); else PIECE_SEQUENCE(F); });
})();
</script>
</body>
</html>
`;
}

/** Plain-words change: the AI rewrites the film's words / colours / pieces; without the AI, simple changes still work. */
export async function piecesEdit({ html, instruction, useAi = true }) {
  const cfg = readPieces(html); if (!cfg) throw new Error('Not a Pieces film');
  const say = String(instruction || '').toLowerCase();
  const next = JSON.parse(JSON.stringify(cfg)); const done = [];
  if (cfg.template) return templateEdit({ cfg, next, say, instruction, useAi, html });
  if (useAi) {
    try {
      const { text } = await geminiGenerate({
        system: 'You edit a short video ad described as JSON: { look: { A, A2 (hex colours), dark (bool) }, energy: "calm"|"medium"|"high", scenes: [{ piece, kind: "dark"|"light"|"brand", data: {...words} }] }. Change only what the owner asks. Keep every piece name from the input (you may remove, reorder or repeat scenes). Never invent prices, phone numbers or addresses. Return JSON: { "look": {...}, "energy": "...", "scenes": [...], "summary": "one short sentence of what you changed" }.',
        messages: [{ role: 'user', text: `FILM: ${JSON.stringify({ look: { A: cfg.look.A, A2: cfg.look.A2, dark: cfg.look.dark }, energy: cfg.energy, scenes: cfg.scenes })}\n\nCHANGE: ${instruction}` }],
        temperature: 0.4, maxOutputTokens: 6000, json: true, timeoutMs: 45000, thinking: 'low',
      });
      const o = JSON.parse(String(text).match(/\{[\s\S]*\}/)[0]);
      if (HEX.test(o.look?.A || '')) next.look.A = o.look.A; if (HEX.test(o.look?.A2 || '')) next.look.A2 = o.look.A2; if (typeof o.look?.dark === 'boolean') next.look.dark = o.look.dark;
      if (['calm', 'medium', 'high'].includes(o.energy)) next.energy = o.energy;
      if (Array.isArray(o.scenes) && o.scenes.length >= 2) next.scenes = o.scenes.filter((s) => s && durOf(s.piece)).map((s) => ({ piece: s.piece, kind: ['dark', 'light', 'brand'].includes(s.kind) ? s.kind : 'dark', data: s.data || {} }));
      return { html: piecesHtml(next, readMusic(html)), summary: str(o.summary, 200) || 'Done! Check the video.' };
    } catch (e) { console.warn('[pieces] AI edit failed, trying simple changes:', e.message); }
  }
  if (/different|another|new mix|remix|shuffle|regenerate|change it/.test(say)) { next.seed = (cfg.seed * 7 + 13) % 2147483647; done.push('a fresh mix of moves and transitions'); }
  if (/dark/.test(say)) { next.look.dark = true; next.scenes.forEach((s) => { if (s.kind === 'light') s.kind = 'dark'; }); done.push('darker scenes'); }
  else if (/light|bright|white/.test(say)) { next.look.dark = false; next.scenes.forEach((s) => { if (s.kind === 'dark' && !DARK_ONLY.has(s.piece)) s.kind = 'light'; }); done.push('lighter scenes'); }
  if (/fast|energ|punch/.test(say)) { next.energy = 'high'; done.push('punchier transitions'); } else if (/slow|calm|soft/.test(say)) { next.energy = 'calm'; done.push('calmer transitions'); }
  const COL = { red: '#E5383B', green: '#1F8A4C', blue: '#1F6FEB', yellow: '#FFC93C', gold: '#D4A24C', orange: '#E8530E', purple: '#7B2CBF', pink: '#E83E8C', teal: '#0FA3A3', black: '#111111' };
  const c = Object.keys(COL).find((w) => new RegExp(`\\b${w}\\b`).test(say)); if (c) { next.look.A = COL[c]; done.push(`${c} accents`); }
  if (!done.length) return null;
  return { html: piecesHtml(next, readMusic(html)), summary: `Done: ${done.join(', ')}.` };
}
async function templateEdit({ cfg, next, say, instruction, useAi, html }) {
  const T = next.template, done = [];
  if (useAi) {
    try {
      const { text } = await geminiGenerate({
        system: `You edit a short video made from a signature motion template, described as JSON: { template: one of ${TEMPLATE_IDS.join(', ')}, intensity: "elegant"|"aggressive"|"mechanical"|"fluid", sound: "beat"|"cinematic"|"ambient"|"none", duration: 6|15|30, colors: { A, A2 } (hex, or null for the template's own), fields: { brand, headline (use | for a line break), sub, cta, points[] } }. Change only what the owner asks. Never invent prices, phone numbers or addresses. Return JSON with the same keys plus "summary": one short sentence of what you changed.`,
        messages: [{ role: 'user', text: `VIDEO: ${JSON.stringify({ template: T.template, intensity: T.intensity || null, sound: T.sound || null, duration: T.duration, colors: T.colors || null, fields: { brand: T.fields.brand, headline: T.fields.headline, sub: T.fields.sub, cta: T.fields.cta, points: T.fields.points } })}\n\nCHANGE: ${instruction}` }],
        temperature: 0.4, maxOutputTokens: 3000, json: true, timeoutMs: 45000, thinking: 'low',
      });
      const o = JSON.parse(String(text).match(/\{[\s\S]*\}/)[0]);
      if (TEMPLATE_IDS.includes(o.template)) T.template = o.template;
      if (['elegant', 'aggressive', 'mechanical', 'fluid'].includes(o.intensity)) T.intensity = o.intensity;
      if (['beat', 'cinematic', 'ambient', 'none'].includes(o.sound)) T.sound = o.sound;
      if ([6, 15, 30].includes(Number(o.duration))) T.duration = Number(o.duration);
      if (o.colors === null) delete T.colors; else if (HEX.test(o.colors?.A || '')) T.colors = { A: o.colors.A, A2: HEX.test(o.colors.A2 || '') ? o.colors.A2 : undefined };
      for (const k of ['brand', 'headline', 'sub', 'cta']) if (typeof o.fields?.[k] === 'string' && o.fields[k].trim()) T.fields[k] = str(o.fields[k], 80);
      if (Array.isArray(o.fields?.points)) T.fields.points = o.fields.points.map((x) => str(x, 40)).filter(Boolean).slice(0, 4);
      next.look = { ...next.look, display: TPL_FONTS[T.template][0], ui: TPL_FONTS[T.template][1] };
      return { html: piecesHtml(next, readMusic(html)), summary: str(o.summary, 200) || 'Done! Check the video.' };
    } catch (e) { console.warn('[pieces] AI template edit failed, trying simple changes:', e.message); }
  }
  if (/different|another|new mix|remix|shuffle|regenerate|change it/.test(say)) { T.seed = next.seed = (cfg.seed * 7 + 13) % 2147483647; done.push('a fresh cut'); }
  if (/fast|energ|punch|aggress|hype/.test(say)) { T.intensity = 'aggressive'; done.push('harder, faster motion'); }
  else if (/slow|calm|soft|elegant|smooth/.test(say)) { T.intensity = 'elegant'; done.push('calmer, smoother motion'); }
  else if (/fluid|liquid|flow/.test(say)) { T.intensity = 'fluid'; done.push('fluid motion'); }
  else if (/tech|robot|mechanic/.test(say)) { T.intensity = 'mechanical'; done.push('mechanical motion'); }
  const n = (say.match(/\b(6|15|30)\s*(s|sec|seconds)\b/) || [])[1]; if (n) { T.duration = Number(n); done.push(`${n} seconds long`); }
  // sound effects are always on -- this only ever turns the background music off
  if (/no sound|no music|mute music|silent/.test(say)) { T.sound = 'none'; done.push('no background music'); }
  const COL = { red: '#E5383B', green: '#1F8A4C', blue: '#1F6FEB', yellow: '#FFC93C', gold: '#D4A24C', orange: '#E8530E', purple: '#7B2CBF', pink: '#E83E8C', teal: '#0FA3A3' };
  const c = Object.keys(COL).find((w) => new RegExp(`\\b${w}\\b`).test(say)); if (c) { T.colors = { A: COL[c], A2: T.colors?.A2 }; done.push(`${c} accents`); }
  if (!done.length) return null;
  return { html: piecesHtml(next, readMusic(html)), summary: `Done: ${done.join(', ')}.` };
}
const readMusic = (html) => { const m = String(html || '').match(/window\.ADFLASH_DATA = (.*);\n/); try { return m ? JSON.parse(m[1]).music : null; } catch { return null; } };
