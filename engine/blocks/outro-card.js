// Outro block: the offer rendered inside a bordered "card", the CTA as a solid pill below
// it — a different composition from outro-cta's plain stacked text.

export default {
  id: 'outro-card',
  category: 'outro',
  durationMs: 2800,
  slots: ['offer', 'cta'],
  build(values, theme) {
    return {
      blockId: 'outro-card',
      durationMs: 2800,
      background: { type: 'solid', color: theme.bg },
      layers: [
        {
          type: 'text', role: 'offer', text: values.offer, maxChars: 50,
          style: { size: 'lg', weight: 800, color: theme.text, align: 'center', border: `2px solid ${theme.accent}`, radius: 16 },
          position: { x: '50%', y: '42%', anchor: 'center' },
          anim: { in: { kind: 'pop', atMs: 150, durationMs: 500 }, hold: { untilMs: 2400 }, out: { kind: 'fade', durationMs: 300 } },
        },
        {
          type: 'text', role: 'cta', text: values.cta, maxChars: 30,
          style: { size: 'sm', weight: 700, color: theme.bg, align: 'center', bg: theme.accent, radius: 999 },
          position: { x: '50%', y: '64%', anchor: 'center' },
          anim: { in: { kind: 'rise-fade', atMs: 600, durationMs: 450 }, hold: { untilMs: 2400 }, out: { kind: 'fade', durationMs: 300 } },
        },
      ],
    };
  },
};
