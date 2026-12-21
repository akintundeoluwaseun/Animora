// The voice-over for a Motion film is read from the film itself: each scene speaks what that scene shows,
// timed to that scene. (The plan's own voice-over script was written separately and drifted from the picture.)
import { readMotion } from './page.js';

const RATE = 3.0;   // the fastest pace that still sounds clear (MAX_RATE in voice.js); scenes are short
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const list = (v) => (Array.isArray(v) ? v.flatMap((x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? [x.name || x.title || x.label, x.price || x.value].filter(Boolean).map(String) : [])) : []);
const sentence = (...parts) => parts.map(str).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
const endStop = (s) => (s && !/[.!?]$/.test(s) ? `${s}.` : s);

/** What a beat says out loud ('' when it shows nothing worth reading). */
export function spokenFor(b, brand = '') {
  switch (b.type) {
    case 'words': return endStop(list(b.lines).join(' '));
    case 'icon': return endStop(sentence(b.prefix, brand));
    case 'search': return endStop(sentence(str(b.lead).replace(/\?*$/, '?'), b.title));
    case 'button': return endStop(sentence(b.lead, b.label));
    case 'end': return endStop(sentence(brand ? brand + '.' : '', b.tagline, b.contact ? `Call ${b.contact}` : ''));
    default: return endStop(sentence(b.lead, b.title, b.label, b.name, b.value, b.price, ...list(b.lines), ...list(b.items).slice(0, 4), b.text, b.sub));
  }
}

/** Cut a line to what can be said in `seconds` without rushing. */
function fit(text, seconds) {
  const max = Math.max(2, Math.floor(seconds * RATE));
  const words = text.split(/\s+/);
  if (words.length <= max) return text;
  const sents = text.match(/[^.!?]+[.!?]*/g) || [text];
  let out = '';
  for (const s of sents) { if ((out + s).split(/\s+/).filter(Boolean).length > max) break; out += s; }
  return (out || words.slice(0, max).join(' ')).trim();
}

/** Scenes for generateVoiceTrack: [{ start, end, voiceover }] read from the film's own beats; null when this is not a Motion film. */
export function motionVoiceScenes(html) {
  const m = readMotion(html);
  if (!m?.beats?.length) return null;
  let t = 0; const scenes = [];
  m.beats.forEach((b, i) => {
    const start = t, end = t + b.dur; t = end;
    // the fullest version that fits; a closing scene drops the brand name before it drops the contact
    const room = b.dur - 0.35, count = (x) => x.split(/\s+/).filter(Boolean).length;
    const full = spokenFor(b, m.brand), lean = b.type === 'end' ? spokenFor(b, '') : '';
    const said = count(full) <= room * RATE ? full : lean && count(lean) <= room * RATE ? lean : fit(lean || full, room);
    if (said) scenes.push({ id: `b${i + 1}`, start: Math.round(start * 100) / 100, end: Math.round(end * 100) / 100, voiceover: said });
  });
  return scenes.length ? scenes : null;
}
