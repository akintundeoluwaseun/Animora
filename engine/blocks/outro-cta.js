// Outro block: the offer + a call to action. If the user didn't type a CTA, the director
// fills in a plain, real one ("Message us to order") — it never leaves this blank and it
// never fills it with the style note.

export default {
  id: 'outro-cta',
  category: 'outro',
  durationMs: 2800,
  slots: ['offer', 'cta'],
  build(values, theme) {
    return {
      blockId: 'outro-cta',
      durationMs: 2800,
      background: { type: 'gradient-drift', from: theme.bg2, to: theme.bg },
      layers: [
        {
          type: 'text', role: 'offer', text: values.offer, maxChars: 50,
          style: { size: 'lg', weight: 800, color: theme.text, align: 'center' },
          position: { x: '50%', y: '44%', anchor: 'center' },
          anim: { in: { kind: 'rise-fade', atMs: 150, durationMs: 550 }, hold: { untilMs: 2400 }, out: { kind: 'fade', durationMs: 300 } },
        },
        {
          type: 'text', role: 'cta', text: values.cta, maxChars: 30,
          style: { size: 'sm', weight: 700, color: theme.accent, align: 'center' },
          position: { x: '50%', y: '58%', anchor: 'center' },
          anim: { in: { kind: 'rise-fade', atMs: 550, durationMs: 450 }, hold: { untilMs: 2400 }, out: { kind: 'fade', durationMs: 300 } },
        },
      ],
    };
  },
};
