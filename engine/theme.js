// A small, fixed set of professionally paired color themes. The director picks ONE per
// video (from style.colorSeed, or rotates if none given) — it never invents colors itself,
// which is how the old engine ended up with clashing, randomly-generated palettes.

export const THEMES = Object.freeze({
  cobalt: { bg: '#0B1020', bg2: '#131A33', accent: '#4C7CFF', text: '#F5F7FF', soft: '#AAB4D6' },
  ember: { bg: '#1A0E0A', bg2: '#2B1710', accent: '#FF7A45', text: '#FFF5EF', soft: '#D9B7A6' },
  jade: { bg: '#071512', bg2: '#0E241D', accent: '#2FD98A', text: '#EFFFF8', soft: '#9FCBB7' },
  grape: { bg: '#140B1F', bg2: '#231433', accent: '#B06CFF', text: '#F7EFFF', soft: '#C6AEDB' },
});

const ORDER = Object.keys(THEMES);

/** Deterministic: the same colorSeed always yields the same theme, so re-rendering a
 *  video (e.g. after a QA retry) never silently changes its colors. */
export function pickTheme(colorSeed) {
  if (!colorSeed) return THEMES[ORDER[0]];
  let h = 0;
  for (let i = 0; i < colorSeed.length; i++) h = (h * 31 + colorSeed.charCodeAt(i)) >>> 0;
  return THEMES[ORDER[h % ORDER.length]];
}
