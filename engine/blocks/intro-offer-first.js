// Intro block: "offer-first opening" (spec section 9). Unlike the other 3 intros, which
// lead with the business name, this one leads with the user's own offer/headline — the
// business name becomes a smaller sub-line underneath. Only a real creative-direction
// choice when the business actually gave an offer; falls back to the headline otherwise
// (never invents one), same honesty rule as every other block here.

export default {
  id: 'intro-offer-first',
  category: 'intro',
  durationMs: 2600,
  slots: ['headline'], // 'offer' is optional — see build()
  build(values, theme) {
    // prefer the real offer line as the hook; if the business didn't give one, the
    // headline (business name) is still real content, just less of an "offer-first" hook.
    const hook = values.offer || values.headline;
    const subline = values.offer ? values.headline : values.tag || '';
    const layers = [
      {
        type: 'text', role: 'headline', text: hook, maxChars: 60,
        style: { size: 'xl', weight: 800, color: theme.text, align: 'center' },
        position: { x: '50%', y: '42%', anchor: 'center' },
        anim: { in: { kind: 'pop', atMs: 80, durationMs: 480 }, hold: { untilMs: 2200 }, out: { kind: 'fade', durationMs: 300 } },
      },
    ];
    if (subline) {
      layers.push({
        type: 'text', role: 'subline', text: subline, maxChars: 40,
        style: { size: 'sm', weight: 700, color: theme.soft, align: 'center' },
        position: { x: '50%', y: '58%', anchor: 'center' },
        anim: { in: { kind: 'rise-fade', atMs: 420, durationMs: 420 }, hold: { untilMs: 2200 }, out: { kind: 'fade', durationMs: 300 } },
      });
    }
    return {
      blockId: 'intro-offer-first',
      durationMs: 2600,
      background: { type: 'gradient-drift', from: theme.bg, to: theme.bg2 },
      layers,
    };
  },
};
