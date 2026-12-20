// Second block in the "commercial" category, and the engine's second typography animation
// mode (spec section 4 lists counters alongside word-stagger/kinetic typography). When the
// offer the business actually gave contains a number ("10% off", "₦5000 off every order"),
// that number animates counting up from 0 to its real value — never a number the engine
// invented, and the number is always the one in the real offer text, read directly out of
// it. When the offer has no number in it at all ("Quality you can trust"), there's nothing
// honest to count up to, so this falls back to a plain static reveal of the full offer
// text — never a broken half-rendered counter, never an invented placeholder number.
//
// Unlike commercial-cta-strong (its sibling in this category, deliberately cta-only so it
// never repeats the outro's offer+cta recap), this one DOES show the offer again, with a
// different, more dramatic treatment (an animated count-up) at a different point in the
// video. That's a deliberate, common pattern in real commercial video — flash the number
// big once, then calmly restate offer+cta together at the close — not an oversight; a
// business lands on whichever of the two commercial designs pick.js's seeded choice picks.

/** Finds the first run of digits in `text` and splits around it. Returns null when there
 *  is no number at all (the caller falls back to a plain text reveal in that case). */
function parseCountUp(text) {
  const m = String(text).match(/^(.*?)(\d+(?:\.\d+)?)(.*)$/s);
  if (!m) return null;
  return { prefix: m[1], value: Number(m[2]), suffix: m[3] };
}

export default {
  id: 'commercial-count-up',
  category: 'commercial',
  durationMs: 2400,
  slots: ['offer'],
  build(values, theme) {
    const countUp = parseCountUp(values.offer);
    const layer = countUp
      ? {
          type: 'text', role: 'offer', text: values.offer, maxChars: 50, countUp,
          style: { size: 'xl', weight: 800, color: theme.accent, align: 'center' },
          position: { x: '50%', y: '50%', anchor: 'center' },
          anim: { in: { kind: 'count-up', atMs: 150, durationMs: 900 }, hold: { untilMs: 2100 }, out: { kind: 'fade', durationMs: 260 } },
        }
      : {
          // no number in the real offer — honest fallback, not a broken counter.
          type: 'text', role: 'offer', text: values.offer, maxChars: 50,
          style: { size: 'lg', weight: 800, color: theme.text, align: 'center' },
          position: { x: '50%', y: '50%', anchor: 'center' },
          anim: { in: { kind: 'rise-fade', atMs: 150, durationMs: 420 }, hold: { untilMs: 2100 }, out: { kind: 'fade', durationMs: 260 } },
        };
    return {
      blockId: 'commercial-count-up',
      durationMs: 2400,
      background: { type: 'solid', color: theme.bg },
      layers: [layer],
    };
  },
};
