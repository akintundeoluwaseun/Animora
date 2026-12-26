/* Animora Motion pieces, batch 9: second new-scene batch for the dynamic registry (server/ai/pieces/registry.js).
   Covers product ads, software demos, promotional offers, abstract geometric motion, social-ad/story
   compositions, brand identity, and animated infographics -- auto-discovered, no compose.js/index.js edits.
   Needs pieces.js + atoms.js (+ registry.js server-side). */
(function () {
  'use strict';
  const P = window.PIECES, X = window.PIECE_UTILS;
  const { el, sv, esc, rgba, mix, on, inkOn, fit, seeded } = X;
  const cardBg = (ctx, L, ink) => L.dataset.kind === 'brand' ? (ink === '#111114' ? 'rgba(255,255,255,.94)' : 'rgba(0,0,0,.4)') : (L.dataset.kind === 'light' ? '#FFFFFF' : rgba('#FFFFFF', 0.08));
  const fillColor = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? ink : look.A;
  const onFill = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? (ink === '#111114' ? '#F6F5F8' : '#111114') : on(look.A);

  // ============================================================= OPENERS (4) -- abstract geometric, no requires

  // Flat shards slide in from alternating edges and lock together into a jagged backdrop panel -- a hard
  // geometric assembly distinct from open-prism's floating triangles (these interlock flush, no overlap gaps).
  P['open-shards'] = {
    family: 'opener', label: 'Shard assembly', tags: { energy: 'high' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cols = 5, colW = W / cols;
      for (let i = 0; i < cols; i++) {
        const tone = i % 2 ? rgba(look.A, 0.85) : rgba(mix(look.A, '#000000', 0.25), 0.85);
        const skew = i % 2 ? 6 : -6;
        const shard = el('div', `position:absolute;left:${i * colW}px;top:0;width:${colW + 2}px;height:${H * 0.5}px;background:${tone};transform:skewX(${skew}deg);transform-origin:0% 0%;`, L);
        ctx.tl.fromTo(shard, { y: (i % 2 ? -1 : 1) * H * 0.6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, t0 + i * 0.07);
      }
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:62%;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${90 * U}px;line-height:1.08;color:${ink};`, box, esc(d.headline));
      fit(head, W - 160 * U, 90 * U, 44 * U);
      ctx.tl.fromTo(head, { opacity: 0, y: 24 * U }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, t0 + 0.5);
      if (d.sub) {
        const sub = el('div', `margin-top:${18 * U}px;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;letter-spacing:.24em;text-transform:uppercase;color:${rgba(ink, 0.7)};`, box, esc(d.sub));
        ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.4 }, t0 + 0.9);
      }
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.55 }, { t: t0 + 0.4, k: 'impact', v: 0.4 });
      return t0 + this.dur;
    },
  };

  // A burst of confetti dots and bars explodes outward from center then settles as scattered backdrop
  // texture -- a celebratory/promo mood distinct from open-prism's hard facets and open-radial-bars' pulse.
  P['open-confetti-burst'] = {
    family: 'opener', label: 'Confetti burst', tags: { energy: 'high' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const rand = seeded((ctx.salt || 'c').length * 71 + 5);
      const n = 26, cx = W / 2, cy = H * 0.4;
      for (let i = 0; i < n; i++) {
        const a = rand() * Math.PI * 2, dist = (220 + rand() * 480) * U;
        const isBar = i % 3 === 0;
        const size = (10 + rand() * 14) * U;
        const tone = i % 2 ? look.A : mix(look.A, '#FFFFFF', 0.4);
        const piece = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${isBar ? size * 2.2 : size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:${isBar ? 3 * U : '50%'};background:${tone};`, L);
        ctx.tl.fromTo(piece, { x: 0, y: 0, rotation: 0, opacity: 0 }, { x: Math.cos(a) * dist, y: Math.sin(a) * dist, rotation: rand() * 360, opacity: 1, duration: 0.9 + rand() * 0.3, ease: 'power2.out' }, t0 + rand() * 0.15);
      }
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${cy}px;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${92 * U}px;line-height:1.08;color:${ink};`, box, esc(d.headline));
      fit(head, W - 170 * U, 92 * U, 44 * U);
      ctx.tl.fromTo(head, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.8)' }, t0 + 0.3);
      ctx.sfx.push({ t: t0, k: 'impact', v: 0.5 }, { t: t0 + 0.1, k: 'pop', v: 0.4 });
      return t0 + this.dur;
    },
  };

  // Horizontal wave lines ripple across the frame like an equalizer/sound-wave motif, settling flat
  // behind the headline -- an audio/energy abstraction distinct from the particle/facet openers.
  P['open-wave-lines'] = {
    family: 'opener', label: 'Wave lines', tags: { energy: 'medium' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const rows = 9, cy = H * 0.42;
      for (let i = 0; i < rows; i++) {
        const y = cy + (i - rows / 2) * 34 * U;
        const path = sv('svg', { width: W, height: 60 * U, viewBox: `0 0 ${W} 60`, style: `position:absolute;left:0;top:${y}px;` }, L);
        const amp = 10 + (i % 3) * 6;
        const d2 = `M0 30 Q ${W * 0.25} ${30 - amp} ${W * 0.5} 30 T ${W} 30`;
        const line = sv('path', { d: d2, stroke: rgba(look.A, 0.18 + (i % 4) * 0.08), 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, path);
        ctx.tl.fromTo(line, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + i * 0.04);
        ctx.tl.to(path, { x: (i % 2 ? -1 : 1) * 30 * U, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }, t0 + 0.3);
      }
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${cy}px;transform:translateY(-50%);text-align:center;background:${look.dark ? 'rgba(13,13,16,.55)' : 'rgba(255,255,255,.7)'};padding:${18 * U}px 0;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${88 * U}px;line-height:1.08;color:${ink};`, box, esc(d.headline));
      fit(head, W - 170 * U, 88 * U, 44 * U);
      ctx.tl.fromTo(head, { opacity: 0, y: 16 * U }, { opacity: 1, y: 0, duration: 0.6 }, t0 + 0.4);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.4 });
      return t0 + this.dur;
    },
  };

  // A hard-edged spotlight rectangle sweeps once across the frame left to right, flashing the headline
  // into view as it passes -- a cinematic reveal distinct from the soft radial spotlight used on pricing.
  P['open-spotlight-sweep'] = {
    family: 'opener', label: 'Spotlight sweep', tags: { energy: 'high' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const dim = el('div', `position:absolute;inset:0;background:${look.dark ? '#0A0A0D' : '#EDEDF0'};`, L);
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${92 * U}px;line-height:1.08;color:${ink};`, box, esc(d.headline));
      fit(head, W - 170 * U, 92 * U, 44 * U);
      void dim;
      const beam = el('div', `position:absolute;left:${-W * 0.3}px;top:0;width:${W * 0.5}px;height:${H}px;background:linear-gradient(90deg, transparent, ${rgba(look.A, 0.5)} 50%, transparent);transform:skewX(-12deg);`, L);
      ctx.tl.fromTo(beam, { x: 0 }, { x: W * 1.6, duration: 0.9, ease: 'power2.inOut' }, t0 + 0.2);
      ctx.tl.fromTo(head, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t0 + 0.55);
      if (d.sub) {
        const sub = el('div', `margin-top:${18 * U}px;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;letter-spacing:.24em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, box, esc(d.sub));
        ctx.tl.to(sub, { opacity: 1, duration: 0.4 }, t0 + 0.8);
      }
      ctx.sfx.push({ t: t0 + 0.2, k: 'whoosh', v: 0.55 }, { t: t0 + 0.55, k: 'impact', v: 0.35 });
      return t0 + this.dur;
    },
  };

  // ============================================================= TEXT (4) -- social-ad / kinetic-type, no requires

  // The headline splits along a jagged horizontal tear, the two halves slide apart to reveal a solid
  // color gap, then snap back together -- a reveal-through-fracture technique distinct from text-redact's
  // flat sliding bar.
  P['text-split-reveal'] = {
    family: 'text', label: 'Split tear', tags: { energy: 'medium' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;overflow:visible;`, L);
      const mk = (clip, dy) => {
        const row = el('div', `position:relative;font-family:${look.display};font-weight:${look.dw};font-size:${84 * U}px;line-height:1.1;color:${ink};clip-path:${clip};`, box, esc(d.headline));
        fit(row, W - 160 * U, 84 * U, 40 * U);
        return row;
      };
      const top = mk('polygon(0 0,100% 0,100% 50%,0 50%)', -1);
      const bottom = mk('polygon(0 50%,100% 50%,100% 100%,0 100%)', 1);
      bottom.style.position = 'absolute'; bottom.style.inset = '0';
      ctx.tl.fromTo(top, { y: 0 }, { y: -18 * U, duration: 0.4, ease: 'power2.out' }, t0 + 0.2);
      ctx.tl.to(top, { y: 0, duration: 0.4, ease: 'power2.in' }, t0 + 0.75);
      ctx.tl.fromTo(bottom, { y: 0 }, { y: 18 * U, duration: 0.4, ease: 'power2.out' }, t0 + 0.2);
      ctx.tl.to(bottom, { y: 0, duration: 0.4, ease: 'power2.in' }, t0 + 0.75);
      ctx.sfx.push({ t: t0 + 0.2, k: 'whoosh', v: 0.4 }, { t: t0 + 1.15, k: 'impact', v: 0.35 });
      if (d.sub) {
        const sub = el('div', `margin-top:${24 * U}px;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, box, esc(d.sub));
        ctx.tl.to(sub, { opacity: 1, duration: 0.4 }, t0 + 1.3);
      }
      void H;
      return t0 + this.dur;
    },
  };

  // Words are listed one per line, each sliding in from the right and underlined as it lands -- a
  // social-caption / story-text rhythm distinct from text-domino's alternating left/right falls.
  P['text-kinetic-list'] = {
    family: 'text', label: 'Kinetic list', tags: { energy: 'medium' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const lines = Array.isArray(d.headline) ? d.headline : String(d.headline || '').split('\n');
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);`, L);
      lines.forEach((line, i) => {
        const row = el('div', `position:relative;font-family:${look.display};font-weight:${look.dw};font-size:${66 * U}px;line-height:1.3;color:${ink};`, box, esc(line));
        fit(row, W - 160 * U, 66 * U, 36 * U);
        const underline = el('div', `height:${5 * U}px;background:${look.A};transform-origin:0% 50%;transform:scaleX(0);margin-top:${4 * U}px;`, row);
        ctx.tl.fromTo(row, { x: W * 0.4, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, t0 + i * 0.26);
        ctx.tl.to(underline, { scaleX: 1, duration: 0.3, ease: 'power2.out' }, t0 + i * 0.26 + 0.4);
        ctx.sfx.push({ t: t0 + i * 0.26, k: 'whoosh', v: 0.3 });
      });
      void H;
      return t0 + this.dur;
    },
  };

  // A neon outline traces the headline's own letterforms (stroke-only, transparent fill) before filling
  // solid -- a glow/sign-lit technique distinct from text-glitch and text-mask's gradient wipe.
  P['text-neon-outline'] = {
    family: 'text', label: 'Neon outline', tags: { energy: 'high' }, dur: 3.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${90 * U}px;line-height:1.1;color:transparent;-webkit-text-stroke:${2.5 * U}px ${look.A};text-shadow:0 0 ${20 * U}px ${rgba(look.A, 0.8)};`, box, esc(d.headline));
      fit(head, W - 170 * U, 90 * U, 44 * U);
      ctx.tl.fromTo(head, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t0 + 0.1);
      ctx.tl.to(head, { color: ink, webkitTextStroke: `${0}px transparent`, duration: 0.5, ease: 'power2.out' }, t0 + 0.75);
      if (d.sub) {
        const sub = el('div', `margin-top:${18 * U}px;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;letter-spacing:.24em;text-transform:uppercase;color:${rgba(look.A, 0.9)};opacity:0;`, box, esc(d.sub));
        ctx.tl.to(sub, { opacity: 1, duration: 0.4 }, t0 + 1.1);
      }
      ctx.sfx.push({ t: t0 + 0.1, k: 'whoosh', v: 0.4 }, { t: t0 + 0.75, k: 'chime', v: 0.4 });
      void H;
      return t0 + this.dur;
    },
  };

  // Words land one at a time onto a loose 2-column grid of cells, each cell flashing briefly as its
  // word arrives -- an infographic-like word layout distinct from text-counter-build's single baseline row.
  P['text-stagger-grid'] = {
    family: 'text', label: 'Stagger grid', tags: { energy: 'medium' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const words = (Array.isArray(d.words) && d.words.length ? d.words : String(d.headline || '').split(/\s+/)).filter(Boolean).slice(0, 6);
      const cols = 2, grid = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);display:grid;grid-template-columns:repeat(${cols},1fr);gap:${18 * U}px;`, L);
      words.forEach((w, i) => {
        const cell = el('div', `padding:${26 * U}px ${20 * U}px;border-radius:${18 * U}px;background:${rgba(look.A, 0.12)};border:${2 * U}px solid ${rgba(look.A, 0.3)};text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${40 * U}px;color:${ink};`, grid, esc(w));
        fit(cell, (W - 170 * U) / cols - 40 * U, 40 * U, 22 * U);
        ctx.tl.fromTo(cell, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)' }, t0 + i * 0.15);
        ctx.sfx.push({ t: t0 + i * 0.15, k: 'pop', v: 0.35 });
      });
      void H;
      return t0 + this.dur;
    },
  };

  // ============================================================= PHOTO (4) -- product ad / software demo, all require photosMin:1

  // The image sits inside a flat phone-screen mockup frame -- a UI/software-demo presentation distinct
  // from every other photo scene, which show the image as a product shot, not an app screen.
  P['photo-device-mockup'] = {
    family: 'photo', label: 'Device mockup', tags: { energy: 'calm' }, dur: 4.0, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const w = W * 0.46, h = H * 0.56, cx = W / 2, cy = H * 0.46;
      const body = el('div', `position:absolute;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;border-radius:${38 * U}px;background:#111114;box-shadow:0 ${30 * U}px ${60 * U}px rgba(0,0,0,.45);padding:${14 * U}px;`, L);
      const screen = el('div', `position:relative;width:100%;height:100%;border-radius:${26 * U}px;overflow:hidden;background:url("${d.img}") 50% 50%/cover;`, body);
      const notch = el('div', `position:absolute;left:50%;top:0;width:${w * 0.3}px;height:${18 * U}px;margin-left:${-w * 0.15}px;background:#111114;border-radius:0 0 ${14 * U}px ${14 * U}px;`, screen);
      ctx.tl.fromTo(body, { y: 60 * U, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' }, t0 + 0.1);
      void notch;
      if (d.kicker) {
        const kick = el('div', `position:absolute;left:0;right:0;top:${cy - h / 2 - 50 * U}px;text-align:center;font-family:${look.ui};font-weight:800;font-size:${24 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, L, esc(d.kicker));
        ctx.tl.to(kick, { opacity: 1, duration: 0.4 }, t0 + 0.6);
      }
      if (d.headline) {
        const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${cy + h / 2 + 30 * U}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${42 * U}px;line-height:1.1;color:${ink};opacity:0;`, L, esc(d.headline));
        fit(cap, W - 160 * U, 42 * U, 26 * U);
        ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      }
      ctx.sfx.push({ t: t0 + 0.1, k: 'whoosh', v: 0.45 }, { t: t0 + 0.7, k: 'pop', v: 0.3 });
      return t0 + this.dur;
    },
  };

  // Two duotone color bars wipe in from top and bottom, meeting at the photo and peeling back to reveal
  // it in full color -- a bold brand-color reveal distinct from the Ken Burns split's diagonal clip.
  P['photo-duotone-stripe'] = {
    family: 'photo', label: 'Duotone peel', tags: { energy: 'high' }, dur: 3.8, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const photo = el('div', `position:absolute;inset:0;background:url("${d.img}") 50% 50%/cover;`, L);
      const top = el('div', `position:absolute;left:0;right:0;top:0;height:52%;background:${look.A};transform-origin:50% 0%;`, L);
      const bottom = el('div', `position:absolute;left:0;right:0;bottom:0;height:52%;background:${mix(look.A, '#000000', 0.3)};transform-origin:50% 100%;`, L);
      ctx.tl.to(top, { scaleY: 0, duration: 0.7, ease: 'power3.inOut' }, t0 + 0.4);
      ctx.tl.to(bottom, { scaleY: 0, duration: 0.7, ease: 'power3.inOut' }, t0 + 0.4);
      void photo; void ink;
      if (d.kicker) {
        const kick = el('div', `position:absolute;left:${40 * U}px;top:${40 * U}px;padding:${12 * U}px ${24 * U}px;border-radius:999px;background:rgba(0,0,0,.55);color:#FFFFFF;font-family:${look.ui};font-weight:800;font-size:${24 * U}px;letter-spacing:.15em;text-transform:uppercase;opacity:0;`, L, esc(d.kicker));
        ctx.tl.to(kick, { opacity: 1, duration: 0.4 }, t0 + 1.0);
      }
      if (d.headline) {
        const cap = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;bottom:${60 * U}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${48 * U}px;color:#FFFFFF;text-shadow:0 ${4 * U}px ${16 * U}px rgba(0,0,0,.6);opacity:0;`, L, esc(d.headline));
        fit(cap, W - 140 * U, 48 * U, 28 * U);
        ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 1.1);
      }
      ctx.sfx.push({ t: t0 + 0.4, k: 'whoosh', v: 0.5 }, { t: t0 + 1.0, k: 'impact', v: 0.3 });
      return t0 + this.dur;
    },
  };

  // The image tile tilts in alongside two empty placeholder tiles that slide in beside it (a layout
  // gesture, not a real multi-photo collage, since only one image is guaranteed) -- animated-layout
  // feel distinct from photo-frame-spin's single centered flip.
  P['photo-grid-tilt'] = {
    family: 'photo', label: 'Grid tilt', tags: { energy: 'medium' }, dur: 3.8, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const gap = 14 * U, cellW = (W - 140 * U - gap * 2) / 3, cellH = H * 0.3, top = H * 0.2;
      const tones = [rgba(look.A, 0.7), null, mix(look.A, '#000000', 0.2)];
      for (let i = 0; i < 3; i++) {
        const x = 70 * U + i * (cellW + gap);
        const cell = el('div', `position:absolute;left:${x}px;top:${top}px;width:${cellW}px;height:${cellH}px;border-radius:${18 * U}px;overflow:hidden;${i === 1 ? `background:url("${d.img}") 50% 50%/cover;` : `background:${tones[i]};`}box-shadow:0 ${14 * U}px ${30 * U}px rgba(0,0,0,.3);`, L);
        ctx.tl.fromTo(cell, { y: (i % 2 ? 1 : -1) * 80 * U, rotation: (i - 1) * 8, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.6)' }, t0 + i * 0.12);
      }
      if (d.headline) {
        const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${top + cellH + 50 * U}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${48 * U}px;line-height:1.1;color:${ink};opacity:0;`, L, esc(d.headline));
        fit(cap, W - 160 * U, 48 * U, 28 * U);
        ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      }
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.45 }, { t: t0 + 0.4, k: 'pop', v: 0.35 });
      return t0 + this.dur;
    },
  };

  // The photo crops in tight through a circular iris that expands from a point to full width -- a
  // lens/aperture-style reveal distinct from photo-tilt-reveal's door swing and photo-frame-spin's flip.
  P['photo-spotlight-crop'] = {
    family: 'photo', label: 'Iris crop', tags: { energy: 'medium' }, dur: 3.6, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const photo = el('div', `position:absolute;inset:0;background:url("${d.img}") 50% 50%/cover;clip-path:circle(0% at 50% 42%);`, L);
      ctx.tl.to(photo, { clipPath: 'circle(75% at 50% 42%)', duration: 0.9, ease: 'power3.out' }, t0 + 0.2);
      void ink;
      if (d.kicker || d.headline) {
        const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;bottom:${70 * U}px;text-align:center;opacity:0;`, L);
        if (d.kicker) el('div', `font-family:${look.ui};font-weight:800;font-size:${24 * U}px;letter-spacing:.22em;text-transform:uppercase;color:#FFFFFF;`, cap, esc(d.kicker));
        const h2 = el('div', `margin-top:${6 * U}px;font-family:${look.display};font-weight:${look.dw};font-size:${46 * U}px;color:#FFFFFF;text-shadow:0 ${4 * U}px ${14 * U}px rgba(0,0,0,.6);`, cap, esc(d.headline || ''));
        fit(h2, W - 140 * U, 46 * U, 26 * U);
        ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.9);
      }
      ctx.sfx.push({ t: t0 + 0.2, k: 'whoosh', v: 0.5 });
      return t0 + this.dur;
    },
  };

  // ============================================================= INFO (3) -- promotional offers / animated infographics

  // Each feature sits in its own icon-tile in a loose grid, tiles flipping face-up in sequence -- a
  // tile-grid infographic distinct from info-timeline's single vertical line and info-orbit's satellites.
  P['info-icon-grid'] = {
    family: 'info', label: 'Icon grid flip', tags: { energy: 'medium' }, dur: 4.2, requires: { featuresMin: 3 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const items = (d.items || []).slice(0, 4);
      if (d.headline) {
        const head = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.14}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${48 * U}px;line-height:1.1;color:${ink};`, L, esc(d.headline));
        fit(head, W - 140 * U, 48 * U, 28 * U);
      }
      const cols = items.length > 3 ? 2 : items.length, gap = 20 * U;
      const cellW = (W - 140 * U - gap * (cols - 1)) / cols;
      const grid = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.3}px;display:grid;grid-template-columns:repeat(${cols},1fr);gap:${gap}px;`, L);
      items.forEach((it, i) => {
        const tile = el('div', `padding:${30 * U}px ${18 * U}px;border-radius:${22 * U}px;background:${cardBg(ctx, L, ink)};text-align:center;transform-origin:50% 50%;`, grid);
        const dot = el('div', `width:${24 * U}px;height:${24 * U}px;border-radius:50%;background:${look.A};margin:0 auto ${14 * U}px;`, tile);
        const lab = el('div', `font-family:${look.ui};font-weight:700;font-size:${28 * U}px;color:${L.dataset.kind === 'brand' ? onFill(ctx, L, ink, look) : ink};`, tile, esc(it));
        fit(lab, cellW - 30 * U, 28 * U, 18 * U);
        void dot;
        ctx.tl.fromTo(tile, { rotationY: -90, opacity: 0 }, { rotationY: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, t0 + 0.4 + i * 0.18);
        ctx.sfx.push({ t: t0 + 0.4 + i * 0.18, k: 'click', v: 0.35 });
      });
      return t0 + this.dur;
    },
  };

  // Features are shown as horizontal bars that grow from zero width in sequence, like a simple ranked
  // infographic -- a literal bar-chart technique distinct from any existing info piece.
  P['info-bar-infographic'] = {
    family: 'info', label: 'Bar infographic', tags: { energy: 'medium' }, dur: 4.0, requires: { featuresMin: 3 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const items = (d.items || []).slice(0, 4);
      if (d.headline) {
        const head = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.16}px;font-family:${look.display};font-weight:${look.dw};font-size:${46 * U}px;line-height:1.1;color:${ink};`, L, esc(d.headline));
        fit(head, W - 140 * U, 46 * U, 28 * U);
      }
      const top = H * 0.32, rowH = 92 * U, maxW = W - 300 * U;
      const rand = seeded((ctx.salt || 'b').length * 31 + 7);
      items.forEach((it, i) => {
        const y = top + i * rowH;
        const label = el('div', `position:absolute;left:${70 * U}px;top:${y}px;width:${200 * U}px;font-family:${look.ui};font-weight:700;font-size:${26 * U}px;color:${ink};`, L, esc(it));
        fit(label, 190 * U, 26 * U, 18 * U);
        const track = el('div', `position:absolute;left:${290 * U}px;top:${y + 8 * U}px;width:${maxW}px;height:${26 * U}px;border-radius:999px;background:${rgba(ink, 0.1)};`, L);
        const w = (0.55 + rand() * 0.4) * maxW;
        const bar = el('div', `position:absolute;left:${290 * U}px;top:${y + 8 * U}px;height:${26 * U}px;border-radius:999px;background:${look.A};width:0px;`, L);
        ctx.tl.fromTo(label, { opacity: 0, x: -10 * U }, { opacity: 1, x: 0, duration: 0.4 }, t0 + 0.3 + i * 0.22);
        ctx.tl.to(bar, { width: w, duration: 0.6, ease: 'power2.out' }, t0 + 0.4 + i * 0.22);
        ctx.sfx.push({ t: t0 + 0.4 + i * 0.22, k: 'whoosh', v: 0.3 });
        void track;
      });
      return t0 + this.dur;
    },
  };

  // A rubber-stamp-style price badge slams down at an angle with an ink-spread flash, like a clearance
  // stamp -- a promotional-offer technique distinct from the spotlight/ticket price scenes already built.
  P['info-price-stamp'] = {
    family: 'info', label: 'Price stamp', tags: { energy: 'high' }, dur: 3.4, requires: { price: true },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cx = W / 2, cy = H * 0.46, R = W * 0.34;
      const flash = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${R * 2.4}px;height:${R * 2.4}px;margin:${-R * 1.2}px 0 0 ${-R * 1.2}px;border-radius:50%;background:${rgba(look.A, 0.3)};`, L);
      ctx.tl.fromTo(flash, { scale: 0, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.5, ease: 'power2.out' }, t0 + 0.35);
      const stamp = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${R * 2}px;height:${R * 2}px;margin:${-R}px 0 0 ${-R}px;border-radius:50%;border:${8 * U}px solid ${look.A};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transform:rotate(-14deg);`, L);
      if (d.label) el('div', `font-family:${look.ui};font-weight:800;font-size:${22 * U}px;letter-spacing:.16em;text-transform:uppercase;color:${look.A};`, stamp, esc(d.label));
      const price = el('div', `margin-top:${6 * U}px;font-family:${look.display};font-weight:${look.dw};font-size:${64 * U}px;color:${ink};white-space:nowrap;`, stamp, esc(d.price || ''));
      fit(price, R * 1.7, 64 * U, 32 * U);
      ctx.tl.fromTo(stamp, { scale: 2.2, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -14, duration: 0.4, ease: 'power3.in' }, t0 + 0.2);
      if (d.cta) {
        const cta = el('div', `position:absolute;left:0;right:0;top:${cy + R + 40 * U}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${28 * U}px;letter-spacing:.14em;text-transform:uppercase;color:${rgba(ink, 0.75)};opacity:0;`, L, esc(d.cta));
        ctx.tl.to(cta, { opacity: 1, duration: 0.4 }, t0 + 0.9);
      }
      ctx.sfx.push({ t: t0 + 0.2, k: 'impact', v: 0.6 }, { t: t0 + 0.35, k: 'whoosh', v: 0.3 });
      return t0 + this.dur;
    },
  };

  // ============================================================= ENDING (3) -- brand identity, contract {name, cta, phone, where}

  // The brand name fills in with a moving gradient sweep (like foil-stamped lettering) rather than a flat
  // fill -- a premium brand-identity technique distinct from end-horizon's static gradient backdrop.
  P['end-gradient-wordmark'] = {
    family: 'ending', label: 'Gradient wordmark', tags: { energy: 'calm' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const stack = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${76 * U}px;line-height:1.1;background:linear-gradient(90deg, ${ink}, ${look.A}, ${ink});background-size:240% 100%;background-position:0% 50%;-webkit-background-clip:text;background-clip:text;color:transparent;opacity:0;`, stack, esc(d.name || ''));
      fit(name, W - 140 * U, 76 * U, 36 * U);
      ctx.tl.to(name, { opacity: 1, duration: 0.3 }, t0 + 0.2);
      ctx.tl.fromTo(name, { backgroundPosition: '0% 50%' }, { backgroundPosition: '-140% 50%', duration: 1.4, ease: 'power2.inOut' }, t0 + 0.2);
      if (d.cta) {
        const cta = el('div', `margin-top:${18 * U}px;font-family:${look.ui};font-weight:700;font-size:${28 * U}px;letter-spacing:.16em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, stack, esc(d.cta));
        ctx.tl.to(cta, { opacity: 1, duration: 0.5 }, t0 + 1.1);
      }
      ctx.sfx.push({ t: t0 + 0.2, k: 'whoosh', v: 0.4 }, { t: t0 + 1.1, k: 'chime', v: 0.4 });
      void H;
      return t0 + this.dur;
    },
  };

  // A rounded sticker badge pops onto the frame with a little overshoot wobble, like a brand sticker
  // slapped down -- a playful, social-sticker close distinct from the formal card/ticket endings.
  P['end-sticker-pop'] = {
    family: 'ending', label: 'Sticker pop', tags: { energy: 'high' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const size = W * 0.62, cx = W / 2, cy = H * 0.44;
      const badge = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:50%;background:${look.A};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 ${20 * U}px ${44 * U}px rgba(0,0,0,.35);border:${6 * U}px dashed ${rgba(on(look.A), 0.4)};`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${48 * U}px;line-height:1.1;color:${on(look.A)};padding:0 ${24 * U}px;`, badge, esc(d.name || ''));
      fit(name, size - 70 * U, 48 * U, 26 * U);
      ctx.tl.fromTo(badge, { scale: 0, rotation: -20 }, { scale: 1, rotation: -6, duration: 0.6, ease: 'elastic.out(1,0.5)' }, t0 + 0.15);
      ctx.sfx.push({ t: t0 + 0.15, k: 'pop', v: 0.55 });
      if (d.cta) {
        const cta = el('div', `position:absolute;left:0;right:0;top:${cy + size / 2 + 36 * U}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${28 * U}px;letter-spacing:.14em;text-transform:uppercase;color:${rgba(ink, 0.75)};opacity:0;`, L, esc(d.cta));
        ctx.tl.to(cta, { opacity: 1, duration: 0.4 }, t0 + 0.9);
      }
      void H;
      return t0 + this.dur;
    },
  };

  // The frame splits into two color panels that slide apart to reveal the brand name centered behind
  // them -- a curtain-opening close distinct from end-scanlines' many thin strips.
  P['end-split-reveal'] = {
    family: 'ending', label: 'Split curtain', tags: { energy: 'medium' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const stack = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${68 * U}px;line-height:1.1;color:${ink};`, stack, esc(d.name || ''));
      fit(name, W - 160 * U, 68 * U, 34 * U);
      if (d.cta) el('div', `margin-top:${16 * U}px;font-family:${look.ui};font-weight:700;font-size:${26 * U}px;letter-spacing:.14em;text-transform:uppercase;color:${look.A};`, stack, esc(d.cta));
      const left = el('div', `position:absolute;left:0;top:0;width:50%;height:100%;background:${look.A};`, L);
      const right = el('div', `position:absolute;left:50%;top:0;width:50%;height:100%;background:${mix(look.A, '#000000', 0.25)};`, L);
      ctx.tl.to(left, { xPercent: -100, duration: 0.7, ease: 'power3.inOut' }, t0 + 0.3);
      ctx.tl.to(right, { xPercent: 100, duration: 0.7, ease: 'power3.inOut' }, t0 + 0.3);
      ctx.sfx.push({ t: t0 + 0.3, k: 'whoosh', v: 0.5 }, { t: t0 + 1.0, k: 'chime', v: 0.35 });
      void H;
      return t0 + this.dur;
    },
  };
})();
