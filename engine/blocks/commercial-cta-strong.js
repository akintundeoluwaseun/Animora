// First block in the "commercial" category (spec's block-taxonomy section lists opening /
// showcase / information / commercial / closing as distinct categories — until now this
// engine only had opening (intro), showcase, information (features) and closing (outro),
// with no dedicated mid-video commercial beat). This is a short, punchy action beat that
// sits between the showcase/features scenes and the outro: just the call to action, large
// and direct, with a small honest eyebrow label (the business category, same source as
// intro-badge/outro-ribbon's tag — never invented). Deliberately does NOT repeat the offer
// text — the outro already closes on offer+cta together, so this scene would be pure
// redundancy if it said the same thing again; here it's the cta alone, isolated and
// emphasized, which is a genuinely different commercial beat, not a re-skinned outro.

export default {
  id: 'commercial-cta-strong',
  category: 'commercial',
  durationMs: 2200,
  slots: ['cta'],
  build(values, theme) {
    const layers = [];
    if (values.tag) {
      layers.push({
        type: 'text', role: 'eyebrow', text: values.tag, maxChars: 20,
        style: { size: 'sm', weight: 700, color: theme.soft, align: 'center' },
        position: { x: '50%', y: '38%', anchor: 'center' },
        anim: { in: { kind: 'rise-fade', atMs: 80, durationMs: 380 }, hold: { untilMs: 1900 }, out: { kind: 'fade', durationMs: 260 } },
      });
    }
    layers.push({
      // 'xl' is reserved for short 1-3 word hero hooks elsewhere in the library (intro
      // blocks) and was never paired with a pill background before this block — tried it
      // here first and a real multi-word cta ("Message us on WhatsApp") wrapped into an
      // ugly multi-line blob with a mid-word break. 'lg' is still a strong, prominent size
      // but actually fits a full cta phrase in the pill the way outro-ribbon's cta (at the
      // smaller 'sm') already proves works.
      type: 'text', role: 'cta', text: values.cta, maxChars: 34,
      style: { size: 'lg', weight: 800, color: theme.bg, align: 'center', bg: theme.accent, radius: 999 },
      position: { x: '50%', y: '54%', anchor: 'center' },
      anim: { in: { kind: 'pop', atMs: 180, durationMs: 460 }, hold: { untilMs: 1900 }, out: { kind: 'fade', durationMs: 260 } },
    });
    return {
      blockId: 'commercial-cta-strong',
      durationMs: 2200,
      background: { type: 'solid', color: theme.bg },
      layers,
    };
  },
};
