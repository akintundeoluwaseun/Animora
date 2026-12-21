// Intro block: the business name reveals over a soft moving gradient. One job, done well,
// rather than a hundred intros done half-well.

export default {
  id: 'intro-reveal',
  category: 'intro',
  durationMs: 2600,
  slots: ['headline'], // business name
  build(values, theme) {
    return {
      blockId: 'intro-reveal',
      durationMs: 2600,
      background: { type: 'gradient-drift', from: theme.bg, to: theme.bg2 },
      layers: [
        {
          type: 'text', role: 'headline', text: values.headline, maxChars: 40,
          style: { size: 'xl', weight: 800, color: theme.text, align: 'center' },
          position: { x: '50%', y: '50%', anchor: 'center' },
          // hold extended close to the block's own end: caught by watching a full export,
          // not a single frame — the old hold (2200 of 2600) left the headline fully faded
          // out ~350ms before the scene transition even began, which on a dark theme with
          // a dark gradient-drift background read as a stretch of empty black screen.
          anim: { in: { kind: 'rise-fade', atMs: 200, durationMs: 650 }, hold: { untilMs: 2450 }, out: { kind: 'fade', durationMs: 150 } },
        },
        {
          type: 'shape', role: 'underline', shape: 'bar', color: theme.accent,
          position: { x: '50%', y: '62%', anchor: 'center' }, size: { w: '18%', h: '3px' },
          anim: { in: { kind: 'wipe-x', atMs: 650, durationMs: 400 }, hold: { untilMs: 2450 }, out: { kind: 'fade', durationMs: 150 } },
        },
      ],
    };
  },
};
