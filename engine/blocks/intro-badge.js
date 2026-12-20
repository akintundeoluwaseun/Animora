// Intro block: headline up top, a small rounded tag chip beneath it (the business's own
// category — never the style note). A different shape language from intro-reveal, so not
// every video opens the same way.

export default {
  id: 'intro-badge',
  category: 'intro',
  durationMs: 2600,
  slots: ['headline', 'tag'],
  build(values, theme) {
    return {
      blockId: 'intro-badge',
      durationMs: 2600,
      background: { type: 'solid', color: theme.bg },
      layers: [
        {
          // 'lg' (not 'xl') and extra vertical clearance to the tag below it — a long
          // business name wraps to 2-3 lines here, and in a short frame (square,
          // landscape) that can run into a fixed-position element below it otherwise.
          type: 'text', role: 'headline', text: values.headline, maxChars: 40,
          style: { size: 'lg', weight: 800, color: theme.text, align: 'center' },
          position: { x: '50%', y: '36%', anchor: 'center' },
          anim: { in: { kind: 'rise-fade', atMs: 150, durationMs: 600 }, hold: { untilMs: 2200 }, out: { kind: 'fade', durationMs: 300 } },
        },
        {
          type: 'text', role: 'tag', text: values.tag, maxChars: 24,
          style: { size: 'sm', weight: 700, color: theme.bg, align: 'center', bg: theme.accent, radius: 999 },
          position: { x: '50%', y: '64%', anchor: 'center' },
          anim: { in: { kind: 'pop', atMs: 550, durationMs: 400 }, hold: { untilMs: 2200 }, out: { kind: 'fade', durationMs: 300 } },
        },
      ],
    };
  },
};
