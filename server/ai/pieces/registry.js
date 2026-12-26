// Dynamic scene/transition registry for the Pieces engine. Every piece already declares its own
// metadata inline, right where it's defined, in the browser-side files (server/ai/motion/browser/pieces*.js
// and atoms.js): `family`, `tags: { energy }`, `dur`, and (new, optional) `requires`. This module reads that
// metadata straight out of the same source text the browser runs -- never a second, hand-maintained list
// that could drift out of sync -- so a scene dropped into any pieces*.js file is discovered, validated and
// made eligible for selection automatically. No change here or in compose.js is needed to add one.
//
// requires (optional, on any piece) tells composePieces what content a scene actually needs before it's
// offered as a candidate -- e.g. `requires: { photosMin: 1 }` for a piece that shows a picture, or
// `requires: { price: true }` for one that shows a price. A piece with no `requires` is assumed to need
// nothing beyond whatever `data` it's handed (true of most text/info pieces that work from words alone).
const PIECE_RE = /P\['([\w-]+)'\]\s*=\s*\{\s*family:\s*'(\w+)'(?:,\s*label:\s*'([^']*)')?[\s\S]*?tags:\s*\{\s*energy:\s*'(\w+)'[^}]*\}[^]*?,\s*dur:\s*([\d.]+)\s*,(?:\s*requires:\s*(\{[^}]*\})\s*,)?/g;

function parseRequires(src) {
  if (!src) return null;
  // the convention is a flat { key: value } object with numeric/boolean/string literals only -- never
  // arbitrary code -- so a small literal parser is enough and nothing here ever runs untrusted input.
  const out = {};
  const re = /(\w+)\s*:\s*(true|false|\d+(?:\.\d+)?|'[^']*')/g;
  let m;
  while ((m = re.exec(src))) {
    const [, k, v] = m;
    out[k] = v === 'true' ? true : v === 'false' ? false : /^'/.test(v) ? v.slice(1, -1) : Number(v);
  }
  return Object.keys(out).length ? out : null;
}

/** Scan the full runtime source (the same string sent to the browser) and build { name -> metadata }. */
export function buildRegistry(runtimeSrc) {
  const byName = {};
  const byFamily = {};
  PIECE_RE.lastIndex = 0;
  let m;
  while ((m = PIECE_RE.exec(runtimeSrc))) {
    const [, name, family, label, energy, dur, requiresSrc] = m;
    const entry = { name, family, label: label || name, energy, dur: Number(dur), requires: parseRequires(requiresSrc) };
    byName[name] = entry;
    (byFamily[family] ||= []).push(entry);
  }
  return {
    byName,
    byFamily,
    all: Object.values(byName),
    dur: (name) => byName[name]?.dur,
    /** Pieces of a family whose `requires` (if any) are satisfied by the given facts, excluding any name already in `exclude`. */
    eligible(family, facts, exclude = []) {
      const skip = new Set(exclude);
      return (byFamily[family] || []).filter((p) => {
        if (skip.has(p.name)) return false;
        const req = p.requires;
        if (!req) return true;
        if (req.photosMin && (facts.photos || []).length < req.photosMin) return false;
        if (req.price && !(facts.priced || /\d/.test(facts.offer || ''))) return false;
        if (req.phone && !facts.phone) return false;
        if (req.place && !facts.place) return false;
        if (req.logo && !facts.logo) return false;
        if (req.featuresMin && (facts.features || []).length < req.featuresMin) return false;
        return true;
      });
    },
  };
}
