// Showcase block: the same one-photo-one-caption contract as product-showcase (image and
// caption both come off the SAME asset object), but the photo sits in a colored frame and
// the caption rides as a small solid chip beneath it instead of plain text.

export default {
  id: 'product-showcase-frame',
  category: 'showcase',
  durationMs: 2400,
  slots: ['image', 'caption'],
  build(values, theme) {
    return {
      blockId: 'product-showcase-frame',
      durationMs: 2400,
      background: { type: 'solid', color: theme.bg2 },
      layers: [
        {
          type: 'image', role: 'photo', src: values.image, assetId: values.assetId,
          border: `4px solid ${theme.accent}`,
          position: { x: '50%', y: '46%', anchor: 'center' }, size: { w: '72%', h: '50%' }, fit: 'cover', radius: 10,
          // pop-scale (not plain pop): this photo is the first thing to appear in the
          // scene, which itself fades in via the scene-level crossfade when one is used —
          // a plain 'pop' would ALSO fade the photo's own opacity from 0, stacking two
          // independent fades into a long, much-too-dark stretch (the exact bug this
          // session traced via a real export: the previous scene's content had already
          // faded out, and this photo was still mostly transparent on top of that).
          // pop-scale keeps the entrance punch (scale 0.6->1) but leaves opacity to
          // whichever transition is bringing the scene in.
          anim: { in: { kind: 'pop-scale', atMs: 0, durationMs: 320 }, hold: { untilMs: 2000 }, out: { kind: 'fade', durationMs: 250 } },
        },
        {
          type: 'text', role: 'caption', text: values.caption, maxChars: 60, assetId: values.assetId,
          style: { size: 'sm', weight: 700, color: theme.bg, align: 'center', bg: theme.text, radius: 10 },
          position: { x: '50%', y: '78%', anchor: 'center' },
          anim: { in: { kind: 'rise-fade', atMs: 500, durationMs: 400 }, hold: { untilMs: 2100 }, out: { kind: 'fade', durationMs: 250 } },
        },
      ],
    };
  },
};
