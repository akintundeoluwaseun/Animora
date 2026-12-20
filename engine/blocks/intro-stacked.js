// Intro block: a thin rule wipes in first, then the headline slides in low (lower third)
// from the left — a different rhythm and composition than intro-reveal or intro-badge.

export default {
  id: 'intro-stacked',
  category: 'intro',
  durationMs: 2600,
  slots: ['headline'],
  build(values, theme) {
    return {
      blockId: 'intro-stacked',
      durationMs: 2600,
      background: { type: 'gradient-drift', from: theme.bg2, to: theme.bg },
      layers: [
        {
          type: 'shape', role: 'rule', shape: 'bar', color: theme.accent,
          position: { x: '50%', y: '62%', anchor: 'center' }, size: { w: '26%', h: '2px' },
          anim: { in: { kind: 'wipe-x', atMs: 100, durationMs: 400 }, hold: { untilMs: 2200 }, out: { kind: 'fade', durationMs: 300 } },
        },
        {
          type: 'text', role: 'headline', text: values.headline, maxChars: 40,
          style: { size: 'xl', weight: 800, color: theme.text, align: 'center' },
          position: { x: '50%', y: '72%', anchor: 'center' },
          anim: { in: { kind: 'slide-fade', from: 'left', atMs: 300, durationMs: 550 }, hold: { untilMs: 2200 }, out: { kind: 'fade', durationMs: 300 } },
        },
      ],
    };
  },
};
