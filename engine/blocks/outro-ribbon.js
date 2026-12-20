// Outro block: a rotated corner "ribbon" accent badge (common in commercial/retail ads)
// instead of outro-cta's plain stack or outro-card's bordered box — a third genuinely
// different composition for the same two slots (offer + cta).

export default {
  id: 'outro-ribbon',
  category: 'outro',
  durationMs: 2800,
  slots: ['offer', 'cta'],
  build(values, theme) {
    const layers = [
      {
        type: 'text', role: 'offer', text: values.offer, maxChars: 50,
        style: { size: 'lg', weight: 800, color: theme.text, align: 'center' },
        position: { x: '50%', y: '46%', anchor: 'center' },
        anim: { in: { kind: 'rise-fade', atMs: 150, durationMs: 460 }, hold: { untilMs: 2400 }, out: { kind: 'fade', durationMs: 300 } },
      },
      {
        type: 'text', role: 'cta', text: values.cta, maxChars: 30,
        style: { size: 'sm', weight: 700, color: theme.bg, align: 'center', bg: theme.accent, radius: 999 },
        position: { x: '50%', y: '66%', anchor: 'center' },
        anim: { in: { kind: 'rise-fade', atMs: 550, durationMs: 420 }, hold: { untilMs: 2400 }, out: { kind: 'fade', durationMs: 300 } },
      },
    ];
    // the ribbon chip itself — a short, non-invented chrome label (the business category,
    // same honest source as intro-badge's tag), angled across the top corner. Only added
    // when a category is actually known, never a placeholder word.
    if (values.tag) {
      layers.push({
        type: 'text', role: 'badge', text: values.tag, maxChars: 20,
        style: { size: 'sm', weight: 700, color: theme.bg, align: 'center', bg: theme.accent, radius: 6 },
        position: { x: '78%', y: '14%', anchor: 'center' },
        rotate: -14,
        anim: { in: { kind: 'pop', atMs: 60, durationMs: 420 }, hold: { untilMs: 2400 }, out: { kind: 'fade', durationMs: 300 } },
      });
    }
    return {
      blockId: 'outro-ribbon',
      durationMs: 2800,
      background: { type: 'solid', color: theme.bg2 },
      layers,
    };
  },
};
