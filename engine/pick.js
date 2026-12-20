// A deterministic picker: the same seed always lands on the same option, so re-rendering
// a video (e.g. after a QA retry) never silently changes its look — but different seeds
// (a different business, a different photo) land on different options. This is what stops
// every video looking like the same template with new content swapped in.

function hash(seed) {
  const s = String(seed || '');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function seededIndex(seed, length) {
  if (!length) return 0;
  return hash(seed) % length;
}

export function seededPick(seed, list) {
  return list[seededIndex(seed, list.length)];
}
