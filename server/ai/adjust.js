// Quick manual changes from the editor's "Adjust" panel (no AI, instant): size / aspect ratio, colours,
// text size and speed. The video keeps its exact shots and timing; only what was changed is different.
import { CANVAS } from '../engine/renderer.js';
import { templateFromPlan } from './templates.js';
import { readData } from './director.js';
import { readFlyer, flyerHtml, isFlyer } from './flyer.js';
import { THEMES } from './themes.js';
import { storyLookInfo, storyAdjust } from './pieces/index.js';
import { isPremium } from './premium/index.js';
import { isMotion, readMotion, motionHtml } from './motion/page.js';
import { lookFor, LOOKS, BY_THEME } from './motion/looks.js';

const HEX = /^#[0-9a-f]{6}$/i;
const VIDEO_SIZES = ['9:16', '1:1', '4:5', '16:9'];
const FLYER_SIZES = ['4:5', '9:16', '1:1', 'A4'];
const getVar = (html, name) => (String(html).match(new RegExp(`--${name}:\\s*([^;]+);`)) || [])[1];
const setVar = (html, name, value) => html.replace(new RegExp(`(--${name}:\\s*)([^;]+)(;)`), `$1${value}$3`);

// the looks a design can switch to, with their names and colours (for the swatches in the panel)
const THEME_LIST = Object.entries(THEMES).map(([key, t]) => ({ key, label: t.label || key, colors: t.colors, mode: t.mode }));
const MUSIC = { piano: { url: '/music/piano.mp3', builtin: 'piano' }, soft: { url: '/music/soft.mp3', builtin: 'soft' } };

/** What the panel shows as the current values. */
const themeKeyOfLook = (key) => Object.entries(BY_THEME).find(([, v]) => v === key)?.[0] || key;
export function currentLook(html) {
  if (isMotion(html)) {
    const m = readMotion(html) || {};
    return { flyer: false, theme: themeKeyOfLook(m.look?.key), themes: THEME_LIST, music: m.music?.builtin || (m.music?.url ? 'own' : 'none'),
      colors: { primary: m.accent, secondary: m.accent2, background: m.look?.bg }, scale: 1, speed: 1 };
  }
  const story = storyLookInfo(html); if (story) return story;
  if (isFlyer(html)) {
    const d = readFlyer(html) || {};
    return { flyer: true, theme: d.theme, themes: THEME_LIST, colors: { primary: d.colors?.primary, secondary: d.colors?.secondary, background: d.colors?.background, text: d.colors?.text } };
  }
  const data = readData(html) || {};
  return {
    flyer: false, theme: data.theme?.key, themes: THEME_LIST, music: data.music?.builtin || (data.music?.url ? 'own' : 'none'),
    colors: { primary: getVar(html, 'primary'), secondary: getVar(html, 'secondary'), background: getVar(html, 'bg'), text: getVar(html, 'text') },
    scale: Number(getVar(html, 'scale') || 1), speed: Number((String(html).match(/const SPEED = ([\d.]+);/) || [])[1] || 1),
  };
}

/**
 * changes: { aspect?, colors?: { primary?, secondary?, background?, text? }, textScale? (multiplier), speed? (multiplier) }
 * Returns { html, aspect, summary } ; throws a plain message when nothing could change.
 */
/** Size, look, colours and music of a Motion film: the storyboard is kept, only how it is dressed changes. */
function adjustMotion(html, changes) {
  const m = readMotion(html); if (!m?.beats) throw new Error("This video can't be adjusted. Try Regenerate.");
  const d = { ...m }, done = []; let aspect = null;
  if (changes.aspect && VIDEO_SIZES.includes(changes.aspect)) {
    const { width, height } = CANVAS[changes.aspect];
    if (width !== d.W || height !== d.H) { d.W = width; d.H = height; aspect = changes.aspect; done.push(`size ${changes.aspect}`); }
  }
  const want = changes.style || changes.theme;
  if (want && (LOOKS[want] || BY_THEME[want]) && (LOOKS[want] ? want : BY_THEME[want]) !== d.look?.key) {
    const look = lookFor(want, {});
    const c = THEMES[changes.theme]?.colors || {};
    d.look = look; d.font = look.ui || d.font; d.accent2 = look.accent2 || c.secondary || d.accent2;
    if (c.primary) d.accent = c.primary;
    done.push(`look (${THEMES[changes.theme]?.label || look.key})`);
  }
  const col = changes.colors || {};
  if (HEX.test(col.primary || '') && col.primary !== d.accent) { d.accent = col.primary; done.push('colours'); }
  if (HEX.test(col.secondary || '') && col.secondary !== d.accent2) { d.accent2 = col.secondary; if (!done.includes('colours')) done.push('colours'); }
  if (HEX.test(col.background || '') && col.background !== d.look?.bg) { d.look = { ...d.look, bg: col.background }; if (!done.includes('colours')) done.push('colours'); }
  if (changes.music && ['none', 'piano', 'soft'].includes(changes.music)) {
    const cur = d.music?.builtin || (d.music ? 'own' : 'none');
    if (cur !== changes.music) { d.music = MUSIC[changes.music] || null; done.push(changes.music === 'none' ? 'no background music' : 'background music'); }
  }
  if (!done.length) throw new Error('Nothing to change.');
  return { html: motionHtml(d), aspect, summary: `Changed: ${done.join(', ')}.` };
}

export function adjustDesign({ html, plan = {}, assets = [], changes = {} }) {
  if (isMotion(html)) return adjustMotion(html, changes);
  const story = storyAdjust(html, changes); if (story) return story;   // Story films are re-told from their own recipe
  if (isPremium(html)) throw new Error('This premium design keeps its own size, colours and timing. Type the change you want (for example "change the headline"), or press Regenerate for a different design.');
  const done = [];
  const colors = Object.fromEntries(Object.entries(changes.colors || {}).filter(([, v]) => HEX.test(String(v || ''))));

  if (isFlyer(html)) {
    const d = readFlyer(html);
    if (!d) throw new Error("This flyer can't be adjusted. Try Regenerate.");
    let aspect = null;
    if (changes.aspect && FLYER_SIZES.includes(changes.aspect)) {
      const { width, height } = CANVAS[changes.aspect];
      if (width !== d.W || height !== d.H) { d.W = width; d.H = height; aspect = changes.aspect; done.push(`size ${changes.aspect}`); }
    }
    if (changes.theme && THEMES[changes.theme] && changes.theme !== d.theme) { d.theme = changes.theme; d.colors = { ...THEMES[changes.theme].colors }; done.push(`look (${THEMES[changes.theme].label || changes.theme})`); }
    if (Object.keys(colors).length) { d.colors = { ...d.colors, ...colors }; done.push('colours'); }
    if (!done.length) throw new Error('Nothing to change.');
    return { html: flyerHtml(d), aspect, summary: `Changed the ${done.join(' and ')}.` };
  }

  const data = readData(html);
  if (!data) throw new Error("This video can't be adjusted. Try Regenerate.");
  let out = html, aspect = null;
  if (changes.aspect && VIDEO_SIZES.includes(changes.aspect)) {
    const { width, height } = CANVAS[changes.aspect];
    if (width !== data.W || height !== data.H) {
      // rebuild the page at the new size, then put back this video's exact shots, timing, look, colours and speed
      const fresh = templateFromPlan({ ...plan, aspect_ratio: changes.aspect }, { themeKey: data.theme?.key || 'bold', assets, beats: data.beats, look: data.theme });
      out = fresh.replace(/window\.ADFLASH_DATA = (.*);\n/, () => `window.ADFLASH_DATA = ${JSON.stringify({ ...data, W: width, H: height }).replace(/</g, '\\u003c')};\n`);
      for (const v of ['primary', 'secondary', 'bg', 'text', 'scale']) { const old = getVar(html, v); if (old) out = setVar(out, v, old); }
      const sp = String(html).match(/const SPEED = ([\d.]+);/); if (sp) out = out.replace(/const SPEED = ([\d.]+);/, sp[0]);
      aspect = changes.aspect; done.push(`size ${changes.aspect}`);
    }
  }
  if (changes.theme && THEMES[changes.theme] && changes.theme !== data.theme?.key) {
    // a whole new look (fonts, colours, background, motion style); the shots, words and timing stay
    const cur = readData(out) || data;
    const { width, height } = { width: cur.W, height: cur.H };
    const asp = Object.entries(CANVAS).find(([, c]) => c.width === width && c.height === height)?.[0] || plan.aspect_ratio || '9:16';
    const keep = Object.fromEntries(['preset', 'tempo', 'finish', 'leaks', 'chroma', 'glow', 'halo'].filter((k) => cur.theme?.[k] !== undefined).map((k) => [k, cur.theme[k]]));
    const fresh = templateFromPlan({ ...plan, aspect_ratio: asp, style: { ...(plan.style || {}), colors: undefined } }, { themeKey: changes.theme, assets, beats: cur.beats, look: keep });
    const nd = readData(fresh);
    out = fresh.replace(/window\.ADFLASH_DATA = (.*);\n/, () => `window.ADFLASH_DATA = ${JSON.stringify({ ...nd, beats: cur.beats, music: cur.music, captions: cur.captions }).replace(/</g, '\\u003c')};\n`);
    const sp = String(html).match(/const SPEED = ([\d.]+);/); if (sp) out = out.replace(/const SPEED = ([\d.]+);/, sp[0]);
    done.push(`look (${THEMES[changes.theme].label || changes.theme})`);
  }
  if (changes.music && ['none', 'piano', 'soft'].includes(changes.music)) {
    const cur = readData(out);
    if (cur) {
      const next = MUSIC[changes.music] || null;
      if ((cur.music?.builtin || (cur.music ? 'own' : 'none')) !== changes.music) {
        out = out.replace(/window\.ADFLASH_DATA = (.*);\n/, () => `window.ADFLASH_DATA = ${JSON.stringify({ ...cur, music: next }).replace(/</g, '\\u003c')};\n`);
        done.push(changes.music === 'none' ? 'no background music' : changes.music === 'piano' ? 'soft piano music' : 'soft background music');
      }
    }
  }
  if (Object.keys(colors).length) {
    if (colors.primary) out = setVar(out, 'primary', colors.primary);
    if (colors.secondary) out = setVar(out, 'secondary', colors.secondary);
    if (colors.background) out = setVar(out, 'bg', colors.background);
    if (colors.text) out = setVar(out, 'text', colors.text);
    done.push('colours');
  }
  const ts = Number(changes.textScale);
  if (ts > 0.4 && ts < 2.5 && ts !== 1) {
    const next = Math.max(0.5, Math.min(1.8, Math.round(Number(getVar(out, 'scale') || 1) * ts * 100) / 100));
    out = setVar(out, 'scale', String(next)); done.push(ts > 1 ? 'bigger text' : 'smaller text');
  }
  const sp = Number(changes.speed);
  if (sp > 0.4 && sp < 2.5 && sp !== 1) {
    const m = out.match(/const SPEED = ([\d.]+);/);
    if (m) { const next = Math.max(0.5, Math.min(2, Math.round(Number(m[1]) * sp * 100) / 100)); out = out.replace(m[0], `const SPEED = ${next};`); done.push(sp > 1 ? 'faster animations' : 'slower animations'); }
  }
  if (!done.length) throw new Error('Nothing to change.');
  return { html: out, aspect, summary: `Changed: ${done.join(', ')}.` };
}

/** The size of a design, read from its own code (so Undo puts the size back too). */
export function aspectOf(html) {
  if (isMotion(html)) { const m = readMotion(html); return Object.entries(CANVAS).find(([, c]) => c.width === m?.W && c.height === m?.H)?.[0] || null; }
  const d = isFlyer(html) ? readFlyer(html) : readData(html);
  if (!d?.W || !d?.H) return null;
  return Object.entries(CANVAS).find(([, c]) => c.width === d.W && c.height === d.H)?.[0] || null;
}

/** What a plain sentence asks for that needs no AI: a named style ("switch to Gold Luxe") or a format ("make it square"). */
export function changesFromText(text) {
  const t = String(text || '').toLowerCase().replace(/[-_]/g, ' ');
  const changes = {};
  const styles = Object.keys(LOOKS).map((slug) => [slug, slug.replace(/-/g, ' ')]).concat(Object.entries(THEMES).map(([k, v]) => [BY_THEME[k] || k, String(v.label || k).toLowerCase()]));
  // "from Naija Bold to Gold Luxe": the style named last is the one wanted
  const hit = styles.filter(([, name]) => name.length > 3 && t.includes(name)).sort((x, y) => t.lastIndexOf(y[1]) - t.lastIndexOf(x[1]))[0];
  if (hit) changes.style = hit[0];
  if (/\b1\s?:\s?1\b|\bsquare\b|\binstagram post\b/.test(t)) changes.aspect = '1:1';
  else if (/\b16\s?:\s?9\b|\blandscape\b|\bwide\b|\byoutube\b|\bwidescreen\b/.test(t)) changes.aspect = '16:9';
  else if (/\b4\s?:\s?5\b|\bportrait post\b/.test(t)) changes.aspect = '4:5';
  else if (/\b9\s?:\s?16\b|\bvertical\b|\bstory\b|\bstatus\b|\breel\b|\btiktok\b/.test(t)) changes.aspect = '9:16';
  return Object.keys(changes).length ? changes : null;
}
