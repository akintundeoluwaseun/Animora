// Showcase block: one photo + its own caption. Used once per asset pair. The slot names
// are deliberately named `image` and `caption` (singular) — a showcase instance only ever
// receives ONE asset object, so there is no array for the image and caption to fall out
// of sync across.

export default {
  id: 'product-showcase',
  category: 'showcase',
  durationMs: 2400,
  slots: ['image', 'caption'],
  build(values, theme) {
    return {
      blockId: 'product-showcase',
      durationMs: 2400,
      background: { type: 'solid', color: theme.bg },
      layers: [
        {
          type: 'image', role: 'photo', src: values.image,
          // the image this layer renders is read from the SAME asset object its caption
          // came from — assetId is carried through purely so QA can double check the bond.
          assetId: values.assetId,
          position: { x: '50%', y: '42%', anchor: 'center' }, size: { w: '78%', h: '52%' }, fit: 'cover', radius: 18,
          anim: { in: { kind: 'slide-fade', from: 'right', atMs: 100, durationMs: 500 }, hold: { untilMs: 2000 }, out: { kind: 'fade', durationMs: 250 } },
        },
        {
          type: 'text', role: 'caption', text: values.caption, maxChars: 60, assetId: values.assetId,
          style: { size: 'md', weight: 700, color: theme.text, align: 'center' },
          position: { x: '50%', y: '80%', anchor: 'center' },
          anim: { in: { kind: 'rise-fade', atMs: 450, durationMs: 450 }, hold: { untilMs: 2100 }, out: { kind: 'fade', durationMs: 250 } },
        },
        {
          type: 'shape', role: 'accent-dot', shape: 'dot', color: theme.accent,
          position: { x: '50%', y: '72%', anchor: 'center' }, size: { w: '6px', h: '6px' },
          anim: { in: { kind: 'pop', atMs: 450, durationMs: 200 }, hold: { untilMs: 2100 }, out: { kind: 'fade', durationMs: 250 } },
        },
      ],
    };
  },
};
