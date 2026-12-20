// Showcase block: the photo fills the upper frame edge-to-edge, caption sits lower like a
// lower-third, on a bold accent-colored background — a third distinct layout for the same
// photo+caption pair (still bound to the same assetId, so QA still catches any drift).

export default {
  id: 'product-showcase-split',
  category: 'showcase',
  durationMs: 2400,
  slots: ['image', 'caption'],
  build(values, theme) {
    return {
      blockId: 'product-showcase-split',
      durationMs: 2400,
      background: { type: 'solid', color: theme.accent },
      layers: [
        {
          type: 'image', role: 'photo', src: values.image, assetId: values.assetId,
          position: { x: '50%', y: '38%', anchor: 'center' }, size: { w: '86%', h: '54%' }, fit: 'cover', radius: 6,
          anim: { in: { kind: 'fade', atMs: 100, durationMs: 450 }, hold: { untilMs: 2000 }, out: { kind: 'fade', durationMs: 250 } },
        },
        {
          type: 'text', role: 'caption', text: values.caption, maxChars: 60, assetId: values.assetId,
          style: { size: 'md', weight: 800, color: theme.bg, align: 'center' },
          position: { x: '50%', y: '82%', anchor: 'center' },
          anim: { in: { kind: 'slide-fade', from: 'right', atMs: 400, durationMs: 400 }, hold: { untilMs: 2100 }, out: { kind: 'fade', durationMs: 250 } },
        },
      ],
    };
  },
};
