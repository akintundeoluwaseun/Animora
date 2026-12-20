// Features block: up to 4 short lines the business typed themselves (never invented here —
// the director only uses this block when the user actually gave feature/benefit text),
// each with its own bullet, staggered in one after another.

export default {
  id: 'features-list',
  category: 'features',
  durationMs: 2600,
  slots: ['items'], // values.items: string[] (1-4), already validated/trimmed by schema.js
  build(values, theme) {
    const items = values.items.slice(0, 4);
    const startY = 50 - (items.length - 1) * 7; // keep the stack vertically centered
    const layers = [];
    items.forEach((text, i) => {
      const y = `${startY + i * 14}%`;
      layers.push({
        type: 'shape', role: `bullet-${i}`, shape: 'dot', color: theme.accent,
        position: { x: '18%', y, anchor: 'center' }, size: { w: '10px', h: '10px' },
        anim: { in: { kind: 'pop', atMs: 150 + i * 220, durationMs: 300 }, hold: { untilMs: 2300 }, out: { kind: 'fade', durationMs: 250 } },
      });
      layers.push({
        type: 'text', role: `feature-${i}`, text, maxChars: 48,
        style: { size: 'md', weight: 700, color: theme.text, align: 'left' },
        position: { x: '54%', y, anchor: 'center' },
        anim: { in: { kind: 'rise-fade', atMs: 180 + i * 220, durationMs: 400 }, hold: { untilMs: 2300 }, out: { kind: 'fade', durationMs: 250 } },
      });
    });
    return {
      blockId: 'features-list',
      durationMs: 2600,
      background: { type: 'solid', color: theme.bg },
      layers,
    };
  },
};
