// The Motion AI director: Gemini writes a beat-by-beat storyboard for THIS business, in the style of
// Apple-like product films. Everything it returns is cleaned (known beats, clipped text, real asset urls,
// sane seconds) before it is animated. If Gemini is off or fails, composeMotion() writes the storyboard.
import { geminiGenerate } from '../../engine/gemini.js';
import { fixPrices, factsFrom } from '../cinema/compose.js';
import { composeMotion, accentFor, BEAT_MIN, BEAT_MAX, MOTION_WANTS, FONTS } from './compose.js';
import { motionHtml, readMotion } from './page.js';
import { lookFor, LOOKS } from './looks.js';
import { isPersonalBirthdayBrief } from '../personal.js';
import { CREATIVE_STANDARD } from '../standard.js';
import { videoGroup, MEMORIAL } from '../closing.js';
import { directionOf } from '../direction.js';
import { qaBeats } from './qa.js';
import { requestSentences } from '../placeholder.js';
import { recall, remember } from './memory.js';
import { pickStructure, structureBrief, conformStructure, composeMiddle, signatureOf, recency, LAYOUTS, MOTIONS } from './structure.js';

// A different creative angle every time, so two people (or two tries) never get the same film with other words in it.
const ANGLES = [
  ['type', 'KINETIC TYPE. Words carry the film: open with a "slam" or "build", use "highlight" and "words" beats, at most one photo beat. No phone-UI objects.'],
  ['photos', 'PHOTO-LED. Their pictures carry the film: open on "photos", add a "grid" if there are 4+, keep text to one short line per beat.'],
  ['calm', 'CALM EDITORIAL. Slow and quiet: "glow" and "build" statements on a dark stage, few beats, long holds, "fade" and "rise" transitions.'],
  ['loud', 'BOLD AND LOUD. Short beats, "slam" words, one brand-colour stage, "whip" and "zoom" transitions, a big number or price if one was given.'],
  ['story', 'A SMALL STORY. A clear beginning, middle and end told with sentences ("words", "highlight", "quote" only if given): what it is, why it matters, what to do.'],
  ['clean', 'CLEAN AND SIMPLE. Light stage, one idea per beat, "icon" then "stack" or "steps", a calm finish.'],
];
// phone-screen mock-ups (a WhatsApp chat, a search bar, a receipt...) only suit a business selling something
const UI_BEATS = new Set(['chat', 'notif', 'search', 'receipt', 'toggles', 'swap', 'phone', 'button']);

const MODEL = process.env.GEMINI_DIRECTOR_MODEL || process.env.GEMINI_CHAT_MODEL || 'gemini-flash-latest';
// Speed: the director answers in seconds with light thinking; if it is slow (busy model, retries), the instant
// rule-based storyboard is used instead of keeping the owner waiting. Tunable with MOTION_AI_DEADLINE_MS.
const DEADLINE = Number(process.env.MOTION_AI_DEADLINE_MS) || 28000;
const THINK = process.env.MOTION_AI_THINKING || 'low';
const withDeadline = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what} took longer than ${Math.round(ms / 1000)}s`)), ms))]);
export const SIZES = { '9:16': [1080, 1920], '1:1': [1080, 1080], '16:9': [1920, 1080], '4:5': [1080, 1350] };
const GLYPHS = ['check', 'bolt', 'heart', 'star', 'bag', 'clock', 'pin', 'chat', 'phone', 'card', 'gift', 'sparkle', 'leaf', 'shield', 'truck', 'cake', 'cup', 'scissors', 'home', 'book', 'chart', 'search', 'tag', 'wifi', 'smile', 'car', 'dumbbell', 'shirt', 'tooth', 'globe', 'money'];
const BGS = ['light', 'dark', 'brand'];
const OUTS = ['push', 'whip', 'zoom', 'rise', 'drop', 'fade', 'wipe', 'dissolve'];
const clip = (s, n) => fixPrices(String(s == null ? '' : s).replace(/\s+/g, ' ').trim()).slice(0, n).trim();
const num = (v, a, b, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };
const idx = (a, n = 4) => (Array.isArray(a) ? a.filter(Number.isInteger).filter((x) => x >= 0 && x < 40).slice(0, n) : []);
const glyph = (g, fb = 'check') => (GLYPHS.includes(g) ? g : fb);

export const BEAT_GUIDE = `BEAT LIBRARY. Every beat: { "type", "dur" (seconds), "bg": "light"|"dark"|"brand", "out": "push"|"whip"|"zoom"|"rise"|"drop"|"fade"|"wipe"|"dissolve", ...fields }. "wipe" (a soft sideways slide) and "dissolve" (a slow cross-fade) are the quiet transitions; the others are fast and blurred.
Glyph names: ${GLYPHS.join(', ')}.
- words: layout? "left" (an editorial statement set left-aligned, lower half) | "right" (right-aligned, high on the stage) | "stagger" (2-3 lines stepping down a diagonal; needs 2+ lines) | "split" (a colour panel covers half the stage and carries the keyword; the rest sits on the other half; needs 2+ words) | "layers" (a giant outlined ghost word drifts behind the statement) | "marquee" (the FIRST line, max 16 chars, runs across the stage in huge bands behind the statement; a kinetic, loud look) | "frame" (minimal: a hairline frame is drawn, one small caption in a corner) | "columns" (structured: the FIRST line is a title, the other 1-3 lines become numbered ruled columns; needs 2+ lines) | "bleed" (the FIRST line is one short word, max 14 chars, set so large it leaves the frame, the other lines small under it). None of these for slam. Omit layout for the centred default. lines [1-3 strings, max 24 chars each], accent [word indexes counted across all lines: the 1-2 words that matter, shown in the brand colour], mode "build" (default: a sentence written word by word) | "slam" (1-5 short words, one huge word at a time) | "glow" (a quiet glowing statement; bg must be "dark"), sub? (a small grey line under it, max 40).
- icon: the brand's app icon (their logo when they gave one). mode "wordmark" (icon slides aside and the name appears) | "welcome" (prefix words then the icon: prefix "Welcome to" / "Meet" / "Say hello to") | "solo"; tagline? (max 34), accent? [word idx of the tagline].
- photos: urls [1-5 EXACT photo urls from the asset list], lines [0-2 short lines], accent?, layout? . Default: their photos floating in depth. layout "full" = one picture fills the screen and drifts (the line sits low, left); "split" = a picture panel on one side, the words on the other; "editorial" = a large bleeding picture with a smaller one overlapping its corner and a quiet caption; "spotlight" = a product-led hero picture bleeding off one edge with a magnified detail circle (side "left"|"right" says which edge); "cascade" = up to 3 pictures stepping diagonally and overlapping, words in the free corner (side "left"|"right"); "triptych" = 2-3 edge-to-edge panels side by side, each moving its own way, lines as a caption. USE THEIR PHOTOS when they have any.
- grid: urls [4-9 exact photo urls], text? (max 30). A tidy photo grid that tilts away in 3D.
- price: label? ("Only" / "Now" / "From" / "Tickets"), value ("₦2,500" or "30% OFF"), sub? (what it is), old? (an old price to strike out, only if given). A giant rolling number. ONLY a real price or offer.
- receipt: title ("Your order"), items [{name, price}] (2-5, REAL products and prices), total? (their sum, only if all prices are known), button? (the call to action). A clean order card; a cursor taps the button.
- stack: title?, accent?, layout?, items [{t (max 24), s? (max 24, e.g. the price), glyph}] (2-4). Pastel cards that stack up; layout "list" = an editorial numbered list instead (typography, no cards); layout "ledger" = structured rows (label left, its price or value right, hairlines), credible and calm.
- toggles: title?, accent?, layout?, items [2-5 strings, max 26]. An iOS settings card; each strength switches on; layout "list" = an editorial numbered list instead; "ledger" as above.
- swap: lead?, accent?, items [2-4 strings, max 20]. A button-pill whose words roll through the list.
- orbit: items [{t (max 16), glyph}] (3-6). The brand icon in the centre, tiles fly in around it.
- steps: title?, accent?, items [{t (max 20), s? (max 30), glyph}] (exactly 3). Cards joined by a line that draws through them.
- notif: items [{title? (default: brand), body (max 70), time? ("now", "2m ago")}] (1-2), lead?. iOS notifications dropping in.
- chat: messages [{from: "me" (the customer) | "biz", text (max 60)}] (2-4). A WhatsApp chat; the business types back.
- search: lead? ("So you search…"), query (max 34, what a customer would type, e.g. "cake shop in ikeja"), title? (brand), sub? (category · area), button? ("Open"/"Call"/"Book"). The business is the answer.
- map: label? ("Find us"), address (street, max 32), sub? (area, city), area? (a district name for the map label), area2?. A pin drops on a clean city map. ONLY a real address.
- calendar: lead? ("Save the date"), accent?, month ("Dec"), day ("14"), title, time? ("8pm"), place?. ONLY a real date.
- countdown: reveal (max 14: "Now open", "It's here"), sub?. 3-2-1 then the reveal. For launches, openings, events.
- highlight: text (a 4-9 word sentence), hot [word indexes to select]. A text selection sweeps over the key words.
- stat: layout? "side" (no card: the number is set huge and left, a rule and the label under it), value ("2,000+"), label ("Happy clients"), sub?, lead?. By default a number card. ONLY a real number.
- ring: value ("30", "24h"), label ("Under 30 minutes"), sub?, fill (0.5-1). A progress ring card. ONLY a real time/number.
- quote: text (max 120), name. ONLY a real customer review they gave.
- phone: text? (max 34). A 3D phone; their app icon gets a badge. Best for apps and online services.
- button: lead? (max 22, e.g. "Ready?"), accent?, label (THE call to action, max 26), done? ("Sent", "Booked", "Calling…"), glyph, sub? (phone / handle). A cursor presses a real button.
- end: tagline? (max 40), accent?, contact? (phone / @handle / website), contactGlyph ("phone"|"search"|"globe"|"pin"), contacts? ([{g:"phone"|"chat"|"globe"|"pin", t}] up to 3, shown as large rows: ALWAYS give every way to reach them), layout? ("cta" = lock-up, line and big contact pills; "stack" = editorial left with ruled contact lines; "split" = colour panel + contacts on paper; "minimal" = hairline + the name set large; "poster" = the closing line is the hero; "photo" = over one of their pictures, with url = an exact photo url; default = icon + name + tagline + contact pill). ALWAYS the last beat; the name and the way to reach them always appear.`;

const system = ({ duration, aspect }) => `${CREATIVE_STANDARD}
You are the creative director of premium films. Your craft has many registers: an Apple-style product film (real UI objects, springy moves), a magazine editorial (asymmetric, overlapping pictures, large type set left or right), a cinematic montage (full-bleed pictures, slow dissolves), a documentary (natural pictures, factual captions), a typographic poster (one huge word leaving the frame), a quiet minimal film (negative space, one idea per beat). The brief's MIDDLE line says which register fits THIS content; follow it. Do not reach for phone-screen cards, pastel lists or a shop button by habit, and do not put every beat in the centre of the stage. You invent a storyboard that is UNIQUE to this business. Never a generic formula.

NEVER INVENT FACTS. Only state what the owner gave you: no made-up times, programmes, events, rooms, prices, slogans-as-facts or places (do not add "Morning Assembly", "Open daily", "Free delivery" unless stated). Short warm lines of feeling ("Welcome back") are fine; claims are not. Never use a label as a headline ("WELCOME BACK DETAILS", "Contact info", "Announcement"): headlines are the message itself.
THE PHONE NUMBER IS THE POINT of the closing card: it must be large, high on the card and easy to read, never small print at the bottom.
YOU ARE ALSO THE COPY EDITOR. People type messily: typos, ALL CAPS, slang, broken English, repeated or nonsensical phrases, prices like N5000 / 5k / 5000 naira / "zobo 700". Make every word on screen correct, natural and premium:
- Fix spelling, grammar and capitalisation. Turn fragments into short, confident ad lines that a stranger instantly understands. Keep the meaning.
- Drop gibberish. Never copy a messy phrase as it is. Never repeat the same line in two beats.
- Prices as "₦5,000". Names, prices, phone numbers, handles and addresses must stay EXACTLY right.

THINK FIRST (before any beat): who will watch this and where? what is the occasion? what ONE specific idea would make a stranger stop and feel something? Put that thinking in "concept" (idea, audience, occasion in one sentence).
- The owner's answers are material, not copy. Rewrite them as polished lines; never paste a raw answer, an instruction or a placeholder onto the screen.
- When the owner gave little, or said things like "anything", "random", "you decide", "surprise me", "up to you": INVENT a concrete, tasteful idea for the occasion yourself (a theme, a story, a line people would repeat). Their instruction words are NOT content and must never appear on screen.
- The owner's text can contain requests to YOU ("make a cool video", "create an ad for my shop", "make it premium"). Those are instructions to you about the film, never words for the screen. Use them only to decide the mood, and write the real lines yourself from the facts.
- Never invent a phone number, website, address, price or name that was not given. A website or "visit / call / order / follow" line appears ONLY if the owner gave that detail and this is an advert.

HOW TO DIRECT
1. Find the one idea this business should be remembered for, then build the film around it.
2. Shape: follow THE STRUCTURE in the brief: its OPENING and ENDING are fixed (do not open on a title card or end on the standard card unless it says so). Between them, 3-6 beats that suit THIS content, using their photos and real objects only where the content calls for them. A "button" beat with the real call to action belongs only to a business selling something.
3. Rhythm: mostly "${duration <= 20 ? 'light' : 'light or dark (pick one theme)'}" stages with one or two contrasting beats; at most ONE "brand" (brand-colour) beat besides the end. Vary the "out" transitions; never the same twice in a row.
4. Keep text short. Each beat says one thing.
5. NEVER invent facts: no made-up prices, ratings, review counts, customer numbers, delivery times, dates, addresses or awards. Use only what the business told you. Story beats (a chat, steps, a search) are fine when they use the business's real details.
6. Use their photos (photos / grid) and their logo appears automatically in icon, notif, search and end beats.
7. The film is ${aspect} and exactly ${duration} seconds: the "dur" values must add up to ${duration}. Minimum seconds per beat: ${Object.entries(BEAT_MIN).map(([k, v]) => `${k} ${v}`).join(', ')}. About one beat per 2.5-3.5 seconds.

${BEAT_GUIDE}

FONTS: ${FONTS.join(', ')}.

Return ONLY JSON: { "concept": "one sentence: the idea", "font": "...", "motion": "kinetic"|"restrained"|"editorial"|"cinematic"|"documentary" (how the film moves: kinetic = springy and fast; restrained = slow fades and tiny camera drift; editorial = sliding masks; cinematic = slow push and dissolves; documentary = gentle drift and cross-fades), "beats": [ ... ] }`;

const strs = (a, n, len) => (Array.isArray(a) ? a : []).map((x) => clip(x, len)).filter(Boolean).slice(0, n);

/** Clean beats from the AI (or a hand edit). Returns beats or null. */
export function sanitizeBeats(raw, { duration, assets = [] } = {}) {
  const urls = new Set((assets || []).map((a) => a.url));
  const out = [];
  for (const b of Array.isArray(raw) ? raw : []) {
    const t = String(b?.type || '');
    if (!(t in BEAT_MIN)) continue;
    const o = { type: t, bg: BGS.includes(b.bg) ? b.bg : 'light', out: OUTS.includes(b.out) ? b.out : 'push', dur: num(b.dur, BEAT_MIN[t], BEAT_MAX[t] * 1.5, BEAT_MIN[t] + 0.4) };
    if (t === 'words') { o.lines = strs(b.lines, 3, 26); if (!o.lines.length) continue; o.accent = idx(b.accent, 3); o.mode = ['build', 'slam', 'glow'].includes(b.mode) ? b.mode : 'build'; if (o.mode === 'glow') o.bg = 'dark'; if (b.sub) o.sub = clip(b.sub, 44); }
    else if (t === 'icon') { o.mode = ['wordmark', 'welcome', 'solo'].includes(b.mode) ? b.mode : 'wordmark'; if (b.prefix) o.prefix = clip(b.prefix, 16); if (b.tagline) o.tagline = clip(b.tagline, 36); o.accent = idx(b.accent, 2); }
    else if (t === 'photos') { o.urls = (b.urls || []).filter((u) => urls.has(u)).slice(0, 5); if (!o.urls.length) continue; o.lines = strs(b.lines, 2, 30); o.accent = idx(b.accent, 2); }
    else if (t === 'grid') { o.urls = (b.urls || []).filter((u) => urls.has(u)).slice(0, 9); if (o.urls.length < 4) continue; if (b.text) o.text = clip(b.text, 32); }
    else if (t === 'price') { o.value = clip(b.value, 14); if (!/\d|free/i.test(o.value)) continue; ['label', 'sub', 'old'].forEach((k) => { if (b[k]) o[k] = clip(b[k], k === 'sub' ? 34 : 14); }); }
    else if (t === 'receipt') { o.items = (b.items || []).filter((x) => x && typeof x === 'object').map((x) => ({ name: clip(x.name, 28), price: clip(x.price, 14) })).filter((x) => x.name).slice(0, 5); if (o.items.length < 2) continue; ['title', 'total', 'button'].forEach((k) => { if (b[k]) o[k] = clip(b[k], 28); }); }
    else if (t === 'stack' || t === 'steps') { o.items = (b.items || []).map((x) => (typeof x === 'string' ? { t: x } : x && typeof x === 'object' ? x : {})).map((x) => ({ t: clip(x.t ?? x.title ?? '', 26), s: clip(x.s ?? x.sub ?? '', 30), glyph: glyph(x.glyph) })).filter((x) => x.t).slice(0, t === 'steps' ? 3 : 4); if (o.items.length < (t === 'steps' ? 3 : 2)) continue; if (b.title) o.title = clip(b.title, 26); o.accent = idx(b.accent, 2); }
    else if (t === 'toggles') { o.items = strs(b.items, 5, 28); if (o.items.length < 2) continue; if (b.title) o.title = clip(b.title, 26); o.accent = idx(b.accent, 2); }
    else if (t === 'swap') { o.items = strs(b.items, 4, 22); if (o.items.length < 2) continue; if (b.lead) o.lead = clip(b.lead, 26); o.accent = idx(b.accent, 2); }
    else if (t === 'orbit') { o.items = (b.items || []).map((x) => (typeof x === 'string' ? { t: x } : x && typeof x === 'object' ? x : {})).map((x) => ({ t: clip(x.t ?? x.title ?? '', 18), glyph: glyph(x.glyph, 'star') })).filter((x) => x.t).slice(0, 6); if (o.items.length < 3) continue; }
    else if (t === 'notif') { o.items = (b.items || []).map((x) => (typeof x === 'string' ? { body: x } : x && typeof x === 'object' ? x : {})).map((x) => ({ title: clip(x.title, 28) || undefined, body: clip(x.body, 76), time: clip(x.time, 10) || undefined })).filter((x) => x.body).slice(0, 2); if (!o.items.length) continue; if (b.lead) o.lead = clip(b.lead, 26); }
    else if (t === 'chat') { o.messages = (b.messages || []).filter((m) => m && typeof m === 'object').map((m) => ({ from: m.from === 'biz' ? 'biz' : 'me', text: clip(m.text, 64) })).filter((m) => m.text).slice(0, 4); if (o.messages.length < 2) continue; }
    else if (t === 'search') { o.query = clip(b.query, 34); if (!o.query) continue; ['lead', 'title', 'sub', 'button'].forEach((k) => { if (b[k]) o[k] = clip(b[k], k === 'button' ? 10 : 34); }); }
    else if (t === 'map') { o.address = clip(b.address, 34); if (!o.address) continue; ['label', 'sub', 'area', 'area2'].forEach((k) => { if (b[k]) o[k] = clip(b[k], k === 'label' ? 14 : 34); }); }
    else if (t === 'calendar') { o.day = clip(b.day, 2); o.month = clip(b.month, 3); if (!/^\d{1,2}$/.test(o.day) || !o.month) continue; ['lead', 'title', 'time', 'place'].forEach((k) => { if (b[k]) o[k] = clip(b[k], 36); }); o.accent = idx(b.accent, 2); }
    else if (t === 'countdown') { o.reveal = clip(b.reveal, 16) || 'Now open'; if (b.sub) o.sub = clip(b.sub, 30); }
    else if (t === 'highlight') { o.text = clip(b.text, 60); if (o.text.split(' ').length < 3) continue; o.hot = idx(b.hot, 3); if (!o.hot.length) o.hot = [o.text.split(' ').length - 1]; }
    else if (t === 'stat') { o.value = clip(b.value, 10); if (!/\d/.test(o.value)) continue; o.label = clip(b.label, 24); ['sub', 'lead'].forEach((k) => { if (b[k]) o[k] = clip(b[k], 30); }); o.accent = idx(b.accent, 2); }
    else if (t === 'ring') { o.value = clip(b.value, 6); if (!/\d/.test(o.value)) continue; o.label = clip(b.label, 24); if (b.sub) o.sub = clip(b.sub, 28); o.fill = num(b.fill, 0.3, 1, 0.82); }
    else if (t === 'quote') { o.text = clip(b.text, 120); if (!o.text) continue; o.name = clip(b.name, 24); }
    else if (t === 'phone') { if (b.text) o.text = clip(b.text, 36); }
    else if (t === 'button') { o.label = clip(b.label, 28); if (!o.label) continue; ['lead', 'done', 'sub'].forEach((k) => { if (b[k]) o[k] = clip(b[k], k === 'sub' ? 34 : 22); }); o.glyph = glyph(b.glyph, 'chat'); o.accent = idx(b.accent, 2); }
    else if (t === 'end') { ['tagline', 'contact'].forEach((k) => { if (b[k]) o[k] = clip(b[k], 42); }); o.accent = idx(b.accent, 2); o.contactGlyph = ['phone', 'search', 'globe', 'pin'].includes(b.contactGlyph) ? b.contactGlyph : 'phone'; if (Array.isArray(b.contacts)) o.contacts = b.contacts.filter((x) => x && typeof x === 'object' && x.t).slice(0, 3).map((x) => ({ g: ['phone', 'chat', 'globe', 'pin', 'search'].includes(x.g) ? x.g : 'phone', t: clip(x.t, 44) })); }
    if ((LAYOUTS[t] || []).includes(b.layout) && !(t === 'words' && o.mode === 'slam')) o.layout = b.layout;
    if (t === 'words' && o.layout) {   // a composition that cannot be drawn from these words falls back to the centred default
      const ls = [].concat(o.lines || []), nw = ls.join(' ').split(/\s+/).filter(Boolean).length;
      if ((o.layout === 'columns' && ls.length < 2) || (o.layout === 'stagger' && ls.length < 2) || (o.layout === 'split' && nw < 2) || (o.layout === 'marquee' && String(ls[0] || '').length > 16) || (o.layout === 'bleed' && String(ls[0] || '').length > 14)) delete o.layout;
    }
    if (t === 'photos' && ['left', 'right'].includes(b.side)) o.side = b.side;
    if (t === 'end' && o.layout === 'photo') { o.url = urls.has(b.url) ? b.url : [...urls][0]; if (!o.url) delete o.layout; }
    out.push(o);
  }
  if (out.length < 3) return null;
  // exactly one end card, last; no two identical beat types in a row (except words)
  const ends = out.filter((b) => b.type === 'end');
  let beats = out.filter((b) => b.type !== 'end');
  beats = beats.filter((b, i) => i === 0 || b.type === 'words' || b.type !== beats[i - 1].type);
  beats.push(ends[0] || { type: 'end', bg: 'brand', out: 'push', dur: BEAT_MIN.end + 0.5 });
  // fit the total length: scale, but never below a beat's minimum
  const total = beats.reduce((a, b) => a + b.dur, 0);
  if (duration) {
    while (beats.reduce((a, b) => a + BEAT_MIN[b.type], 0) > duration && beats.length > 3) beats.splice(beats.length - 2, 1);
    let k = duration / total;
    beats.forEach((b) => { b.dur = Math.max(BEAT_MIN[b.type], b.dur * k); });
    const t2 = beats.reduce((a, b) => a + b.dur, 0);
    const flex = beats.map((b) => b.dur - BEAT_MIN[b.type]); const fsum = flex.reduce((a, b) => a + b, 0);
    if (t2 > duration && fsum > 0) beats.forEach((b, i) => { b.dur -= (t2 - duration) * (flex[i] / fsum); });
    else if (t2 < duration) beats[beats.length - 1].dur += duration - t2;
  }
  beats.forEach((b) => { b.dur = Math.round(b.dur * 100) / 100; });
  return beats;
}

const seedOf = (s) => (Array.from(String(s)).reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 2147483646) + 1;

/** Storyboard -> Motion HTML. Tries Gemini first (when `useAi`), then the rule-based composer. */
export async function directMotion({ plan, brief = null, assets = [], themeColors = {}, images = [], useAi = true, salt = '', avoid = [], style = null, prevAngle = null, prevConcept = '', prevLook = null, prevSig = null, memory = [] }) {
  const group = videoGroup(brief || {});
  // the content decides which storytelling approaches are appropriate; chance only picks among those, and never the one just used
  const dir = directionOf(brief || {});
  const fit = ANGLES.filter((a) => dir.angles.includes(a[0]));
  // creative memory: what the platform made recently counts as "used" (unless the owner chose their own look: then nothing is discouraged)
  const mem = brief?.lookAuto === 'own' ? [] : (memory && memory.length ? memory : recall()).filter(Boolean);
  const recentAngles = new Set(mem.slice(0, 2).map((m) => m.angle));
  let pool = (fit.length ? fit : ANGLES).filter((a) => a[0] !== prevAngle);
  if (pool.some((a) => !recentAngles.has(a[0]))) pool = pool.filter((a) => !recentAngles.has(a[0]));
  const angle = (pool.length ? pool : fit.length ? fit : ANGLES)[Math.floor(Math.random() * Math.max(1, pool.length || 1))];
  const aspect = SIZES[plan.aspect_ratio] ? plan.aspect_ratio : '9:16';
  const [W, H] = SIZES[aspect];
  const duration = Math.max(10, Math.round(Number(plan.duration_seconds) || 24));
  const colors = { ...themeColors, ...(plan.style?.colors || {}) };
  // the chosen style is a whole look: stage, display type, background world, pacing
  // The look stays as chosen unless the owner pressed Regenerate: then Animora moves to another
  // look that still fits the content. A look the owner picked themselves is never changed.
  let useStyle = style;
  const chosen = lookFor(style?.slug || style?.palette?.theme || '', { ...(style?.palette || {}), ...themeColors });
  if (brief?.lookAuto !== 'own' && chosen.key !== 'custom') {
    const regen = !!(salt && prevLook);
    const crowded = regen;   // a first film keeps the look that fits its business; only Regenerate moves on (what other films used lately is no reason to dress a restaurant as a retro poster)
    if (crowded) {
      const cands = [...new Set([chosen.key, ...(dir.styles || []), ...(dir.alts || [])])].filter((k) => LOOKS[k] && !(regen && k === prevLook));
      if (cands.length > 1 || (cands.length === 1 && cands[0] !== chosen.key)) {
        const items = cands.map((k) => [k, 1 / (1 + recency(mem, (m) => m.look === k) * 1.8 + (k === chosen.key && regen ? 0.6 : 0))]);
        let r = Math.random() * items.reduce((a, [, w]) => a + w, 0), k = items[items.length - 1][0];
        for (const [v, w] of items) { r -= w; if (r <= 0) { k = v; break; } }
        if (k !== chosen.key) useStyle = { slug: k, palette: {} };
      }
    }
  }
  const look = lookFor(useStyle?.slug || useStyle?.palette?.theme || '', { ...(useStyle?.palette || {}), ...(useStyle === style ? themeColors : {}) });
  // how the film opens, ends and is composed: chosen from the content, weighed against what was made recently
  const imageUrls = (assets || []).filter((a) => (a.kind || 'image') === 'image' && a.role !== 'logo' && !/logo/i.test(a.name || '')).map((a) => a.url);
  const structure = pickStructure({ direction: dir.id || 'general', angle: angle[0], photos: imageUrls.length, group, memory: mem, solemn: MEMORIAL.test(`${brief?.category || ''} ${brief?.name || ''}`), prev: salt ? prevSig : null, look: look.key });
  const rules = composeMotion(plan, { brief: brief || {}, assets, salt, avoid, colors, look, angle: angle[0], structure });
  const personalBirthday = isPersonalBirthdayBrief(brief || {}, plan);
  const logo = personalBirthday ? null : (assets || []).find((a) => (a.kind || 'image') === 'image' && (a.role === 'logo' || /logo/i.test(a.name || '')));
  let beats = null, font = rules.font, concept = '', aiMotion = null;
  // a personal film that carries the owner's own words keeps them exactly; the AI writes only when they gave none (it invents, never paraphrases a message)
  const ownWords = personalBirthday && !!(brief?.personalMessage || (brief?.memories || []).length);
  if (useAi && !ownWords) {
    try {
      const f = factsFrom(plan, brief || {}, assets);
      const personal = (brief?.kind === 'personal') || personalBirthday;
      const facts = personal ? { occasion: brief?.category || f.cat, person: brief?.name || undefined, relationship: brief?.relationship, milestone: brief?.milestone, owner_message: brief?.personalMessage, memories: brief?.memories, extra: brief?.extra, pasted: brief?.pasteText ? String(brief.pasteText).slice(0, 1500) : undefined } : { brand: rules.brand, category: f.cat, messages: f.headlines, strengths: f.features, products: f.products, call_to_action: f.cta, contact: f.phone, address: f.address, goal: f.goal, offer: brief?.offer, when: brief?.when, extra: brief?.extra, pasted: brief?.pasteText ? String(brief.pasteText).slice(0, 2500) : undefined };
      const assetLines = (assets || []).filter((a) => (a.kind || 'image') === 'image').map((a) => `- url "${a.url}" (${a.role || 'photo'}${a.description ? `, shows: ${a.description}` : ''})`).join('\n') || '- none';
      const wants = [].concat(brief?.scenes || []).filter((id) => MOTION_WANTS[id]);
      const wantLine = wants.length ? `\n\nTHE OWNER CHOSE THESE BEATS (include each, adapted to this business): ${wants.map((id) => `${id} -> ${MOTION_WANTS[id].join(' or ')}`).join('; ')}.` : '';
      const { text } = await withDeadline(geminiGenerate({
        system: system({ duration, aspect }),
        messages: [{ role: 'user', images, text: `THE LOOK (the owner's chosen style): ${look.theme} stages ("bg": "${look.theme}" for most beats; one or two contrasting beats are fine), ${look.energy} energy${look.energy === 'high' ? ' (fast cuts, "slam" hooks, whip/zoom/drop transitions)' : look.energy === 'calm' ? ' (unhurried, "build" or "glow" hooks, push/fade/rise transitions)' : ''}.\n\nTHE BUSINESS (facts you may use, typed by the owner; clean them up): ${JSON.stringify(facts)}\n\nASSETS (use exact urls):\n${assetLines}${wantLine}${avoid.length ? `\n\nTHE LAST VERSION USED THESE BEATS (make this one clearly different: another hook, another order, another stage colour): ${avoid.join(', ')}${prevConcept ? `. Its idea was: "${prevConcept}"` : ''}` : ''}\n\nCREATIVE DIRECTION: ${dir.concept} STORYTELLING ANGLE FOR THIS FILM (follow it; do not use the standard recipe): ${angle[1]}\n\nTHE STRUCTURE (fixed, from the content):\n${structureBrief(structure)}${group !== 'business' ? `\n\nTHIS IS NOT AN ADVERT. Never use these beats: ${[...UI_BEATS].join(', ')}, and no price, offer, order or shop language. NO website, NO phone number, NO "visit", "call", "order", "follow" or "subscribe" line unless the owner gave one. Write warm, specific lines for this person and occasion, using the owner's own words where they gave a message; never invent facts about the person.` : `\n\nUse at most ONE phone-screen beat (${[...UI_BEATS].join(', ')}), and only if it genuinely fits this business; a WhatsApp chat is only for businesses that take orders on WhatsApp.`}\n\nA rule-based draft (arrangement only, you may ignore it): ${JSON.stringify(rules.beats.map((b) => b.type + (b.layout ? ':' + b.layout : '')))}\n\nDirect the film. ${duration} seconds, ${aspect}.` }],
        model: MODEL, temperature: 0.9, maxOutputTokens: 8000, json: true, timeoutMs: DEADLINE, thinking: THINK,
      }), DEADLINE, 'The AI director');
      const j = JSON.parse(String(text).match(/\{[\s\S]*\}/)[0]);
      beats = sanitizeBeats(j.beats, { duration, assets });
      if (beats && structure.presentation) {   // the AI's own layouts are kept; what it left centred by default is composed from the presentation
        beats = composeMiddle(beats, structure);
        if (!structure.presentation.cta && beats.some((x) => x.type === 'button') && beats.length > 4) beats = beats.filter((x) => x.type !== 'button');
      }
      // a phone number, website or handle on screen must be one the owner gave: the AI may not make one up ("Musicmart.com")
      if (beats) {
        const given = `${f.phone || ''} ${f.address || ''} ${brief?.contact || ''} ${brief?.pasteText || ''} ${brief?.extra || ''}`.toLowerCase().replace(/\s+/g, '');
        beats = beats.map((x) => (x.type === 'end' && x.contact && !given.includes(String(x.contact).toLowerCase().replace(/\s+/g, '')) ? { ...x, contact: f.phone || f.address || undefined } : x));
      }
      if (beats) beats = conformStructure(beats, structure, { photoUrls: imageUrls });   // fills layouts the AI left out; its own choices are kept
      if (MOTIONS.includes(j.motion)) aiMotion = j.motion;
      if (beats && group !== 'business') { const kept = beats.filter((x) => !UI_BEATS.has(x.type)); if (kept.length >= 3) beats = kept; }
      if (beats && group === 'business') { let seenUi = 0; const kept = beats.filter((x) => !UI_BEATS.has(x.type) || ++seenUi <= 1); if (kept.length >= 3) beats = kept; }
      if (FONTS.includes(j.font)) font = j.font;
      concept = clip(j.concept, 160);
    } catch (e) { console.warn('[motion] director failed, using the composer:', e.message); }
  }
  const aiBeats = !!beats;
  if (!beats) beats = rules.beats;
  // sound: 'all'/'sfx' = effects, 'none' = silent, 'own' = the owner's track (+ effects), 'piano'/'soft' = a library track
  const sound = plan.sound || (plan.sfx === false ? 'none' : 'sfx');
  const music = sound === 'own' && plan.music_url ? { url: plan.music_url } : sound === 'piano' || sound === 'soft' ? { url: `/music/${sound}.mp3`, builtin: sound } : null;
  const motion = aiBeats && aiMotion ? aiMotion : structure.presentation?.motion || 'kinetic';
  // grounding: whatever the owner typed as a request to the app may shape the film but never appear on it, unless it is also a fact they stated
  const forbid = [brief?.intent, ...requestSentences(brief?.pasteText), ...requestSentences(brief?.extra)];
  const keep = [brief?.name, brief?.headline, ...[].concat(brief?.headlines || [], brief?.features || [], brief?.products || [], brief?.ctas || [], brief?.phrases || []), brief?.cta, brief?.offer, brief?.when, brief?.contact, brief?.personalMessage, ...[].concat(brief?.memories || [])];
  const qa = qaBeats(beats, { energy: look.energy || 'medium', caps: BEAT_MAX, motion, forbid, keep });
  beats = qa.beats;
  const sig = { ...signatureOf(beats, look), angle: angle[0], presentation: structure.presentation?.id || '', motion, intended: { opening: structure.opening, ending: structure.ending, photos: structure.photos } };
  remember(sig);
  const data = { W, H, qa: qa.fixes, angle: angle[0], motion, sig, concept, seed: seedOf(`${rules.brand}${salt}${Math.random()}`), brand: rules.brand, logo: logo?.url || null, font: look.ui || font, look, accent: rules.accent, accent2: look.accent2, beats, sound: sound === 'none' ? 'none' : 'on', music };
  return { html: motionHtml(data), data, concept, source: aiBeats ? 'gemini' : 'template', aiSkipped: ownWords };
}

/** Plain-words edit of a Motion film: Gemini gets the storyboard and returns a new one. */
export async function motionEdit({ html, instruction, assets = [], images = [], history = [] }) {
  const data = readMotion(html);
  if (!data?.beats) throw new Error('Not a Motion video');
  const duration = Math.round(data.beats.reduce((a, s) => a + s.dur, 0));
  const aspect = Object.entries(SIZES).find(([, [w, h]]) => w === data.W && h === data.H)?.[0] || '9:16';
  const past = (history || []).filter((h) => h.role === 'user').slice(-6).map((h) => `- ${h.text}`).join('\n');
  const assetLines = (assets || []).filter((a) => (a.kind || 'image') === 'image').map((a) => `- url "${a.url}" (${a.role || 'photo'})`).join('\n') || '- none';
  const { text } = await withDeadline(geminiGenerate({
    system: `${system({ duration, aspect })}\n\nYOU ARE EDITING AN EXISTING FILM. You get its storyboard and the owner's change request. Return { "beats": [the FULL updated list], "accent"?: "#hex" (only if they asked for another colour), "font"?: "...", "summary": "one short sentence of what you changed" }. Do everything asked in this one edit; change only what was asked; keep everything else exactly as it is. Keep the total at ${duration} seconds unless asked for another length.`,
    messages: [{ role: 'user', images, text: `CURRENT STORYBOARD:\n${JSON.stringify(data.beats)}\n\nASSETS:\n${assetLines}${past ? `\n\nEARLIER REQUESTS (already done; keep them):\n${past}` : ''}\n\nCHANGE REQUEST: ${instruction}` }],
    model: MODEL, temperature: 0.5, maxOutputTokens: 8000, json: true, timeoutMs: DEADLINE + 12000, thinking: THINK,
  }), DEADLINE + 15000, 'The AI editor');
  const j = JSON.parse(String(text).match(/\{[\s\S]*\}/)[0]);
  const want = /(\d{2,3})\s*(s|sec|seconds)\b/i.exec(instruction);
  const beats = sanitizeBeats(j.beats, { duration: want ? Number(want[1]) : duration, assets });
  if (!beats) throw new Error('The edit returned no usable beats');
  const accent = /^#[0-9a-f]{6}$/i.test(j.accent || '') ? j.accent : data.accent;
  const font = FONTS.includes(j.font) ? j.font : data.font;
  return { html: motionHtml({ ...data, beats, accent, font }), summary: clip(j.summary, 200) || 'Done! Check the preview.' };
}

/** Small edits that work without the AI (the practice mode): colour, speed, text size is not a thing here. */
export function motionOfflineEdit(html, instruction) {
  const data = readMotion(html);
  if (!data?.beats) return null;
  const t = String(instruction || '').toLowerCase();
  const changes = [];
  const COLORS = { red: '#E5383B', blue: '#2F6BFF', green: '#16A34A', orange: '#F97316', purple: '#7C3AED', pink: '#DB2777', yellow: '#EAB308', gold: '#C9A227', black: '#111111', teal: '#0D9488', brown: '#8B5E34', navy: '#1E3A8A' };
  const hexm = t.match(/#[0-9a-f]{6}/i);
  const cm = Object.keys(COLORS).find((c) => new RegExp(`\\b${c}\\b`).test(t));
  if (hexm || (cm && /colou?r|accent|brand|make it|change/.test(t))) { data.accent = hexm ? hexm[0] : COLORS[cm]; changes.push('the brand colour'); }
  if (/dark|black background|night/.test(t) && /background|theme|mode|make it/.test(t)) { data.beats.forEach((b) => { if (b.bg === 'light') b.bg = 'dark'; }); changes.push('dark backgrounds'); }
  else if (/light|white background|bright/.test(t) && /background|theme|mode|make it/.test(t)) { data.beats.forEach((b) => { if (b.bg === 'dark' && b.mode !== 'glow') b.bg = 'light'; }); changes.push('light backgrounds'); }
  if (/faster|quicker|speed up|shorter/.test(t)) { data.beats.forEach((b) => { b.dur = Math.max(BEAT_MIN[b.type], Math.round(b.dur * 0.85 * 100) / 100); }); changes.push('a faster pace'); }
  else if (/slower|slow down|longer/.test(t)) { data.beats.forEach((b) => { b.dur = Math.round(Math.min(BEAT_MAX[b.type] * 1.4, b.dur * 1.15) * 100) / 100; }); changes.push('a slower pace'); }
  if (!changes.length) return null;
  return { html: motionHtml(data), changes };
}

export { accentFor };
