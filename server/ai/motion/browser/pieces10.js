/* Animora Motion pieces, batch 10: third new-scene batch for the dynamic registry (server/ai/pieces/registry.js).
   Rounds out remaining brief categories: more abstract geometric motion, product-ad photo treatments,
   promotional offers, animated infographics, and brand-identity endings -- auto-discovered, no compose.js edits.
   Needs pieces.js + atoms.js (+ registry.js server-side). */
(function () {
  'use strict';
  const P = window.PIECES, X = window.PIECE_UTILS;
  const { el, sv, esc, rgba, mix, on, inkOn, fit, seeded } = X;

  // ============================================================= OPENERS (4) -- abstract geometric, no requires

  // Concentric rings ripple outward from center like a droplet, fading as they expand, then the headline
  // fades in over the settled ripple -- a water/ripple motif distinct from the burst/wave/sweep openers.
  P['open-ripple-rings'] = {
    family: 'opener', label: 'Ripple rings', tags: { energy: 'calm' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cx = W / 2, cy = H * 0.4;
      for (let i = 0; i < 4; i++) {
        const ring = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:0px;height:0px;border-radius:50%;border:${5 * U}px solid ${rgba(look.A, 0.6)};`, L);
        ctx.tl.fromTo(ring, { width: 0, height: 0, marginLeft: 0, marginTop: 0, opacity: 0.8 }, { width: W * 0.9, height: W * 0.9, marginLeft: -W * 0.45, marginTop: -W * 0.45, opacity: 0, duration: 1.6, ease: 'power1.out' }, t0 + i * 0.3);
      }
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${cy}px;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${88 * U}px;line-height:1.08;color:${ink};opacity:0;`, box, esc(d.headline));
      fit(head, W - 170 * U, 88 * U, 44 * U);
      ctx.tl.to(head, { opacity: 1, duration: 0.6 }, t0 + 0.7);
      ctx.sfx.push({ t: t0, k: 'tick', v: 0.4 }, { t: t0 + 0.7, k: 'chime', v: 0.4 });
      return t0 + this.dur;
    },
  };

  // A grid of small squares reveals itself tile by tile in a diagonal wipe, uncovering a solid color
  // field behind the headline -- a pixel-reveal technique distinct from the shard/facet openers.
  P['open-grid-reveal'] = {
    family: 'opener', label: 'Grid reveal', tags: { energy: 'medium' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cols = 8, rows = 6, cw = W / cols, ch = (H * 0.5) / rows;
      const bg = el('div', `position:absolute;left:0;top:0;width:${W}px;height:${H * 0.5}px;background:${look.A};`, L);
      void bg;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tile = el('div', `position:absolute;left:${c * cw}px;top:${r * ch}px;width:${cw + 1}px;height:${ch + 1}px;background:${look.dark ? '#0D0D10' : '#F2F2F4'};`, L);
          const delay = (r + c) * 0.035;
          ctx.tl.to(tile, { opacity: 0, duration: 0.01 }, t0 + 0.2 + delay);
        }
      }
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:62%;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${86 * U}px;line-height:1.08;color:${ink};opacity:0;`, box, esc(d.headline));
      fit(head, W - 170 * U, 86 * U, 44 * U);
      ctx.tl.to(head, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      ctx.sfx.push({ t: t0 + 0.2, k: 'tick', v: 0.35 }, { t: t0 + 0.7, k: 'whoosh', v: 0.3 });
      return t0 + this.dur;
    },
  };

  // A solid color panel wipes diagonally across the full frame in one hard sweep, leaving the headline
  // exposed behind it -- a one-shot color wipe distinct from the slower multi-panel split-curtain ending.
  P['open-color-wipe'] = {
    family: 'opener', label: 'Color wipe', tags: { energy: 'high' }, dur: 3.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${92 * U}px;line-height:1.08;color:${ink};`, box, esc(d.headline));
      fit(head, W - 170 * U, 92 * U, 44 * U);
      const wipe = el('div', `position:absolute;inset:${-10 * U}px;background:${look.A};transform:skewX(-10deg) translateX(0);`, L);
      ctx.tl.fromTo(wipe, { xPercent: 0 }, { xPercent: 130, duration: 0.7, ease: 'power3.inOut' }, t0 + 0.15);
      ctx.sfx.push({ t: t0 + 0.15, k: 'whoosh', v: 0.55 }, { t: t0 + 0.85, k: 'impact', v: 0.3 });
      if (d.sub) {
        const sub = el('div', `margin-top:${18 * U}px;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;letter-spacing:.24em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, box, esc(d.sub));
        ctx.tl.to(sub, { opacity: 1, duration: 0.4 }, t0 + 0.95);
      }
      return t0 + this.dur;
    },
  };

  // An organic blob shape morphs through several border-radius states behind the headline, like a lava-
  // lamp blob -- a soft organic-motion opener distinct from every hard-edged geometric opener above.
  P['open-liquid-blob'] = {
    family: 'opener', label: 'Liquid blob', tags: { energy: 'calm' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const size = W * 0.85, cx = W / 2, cy = H * 0.38;
      const blob = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;background:${rgba(look.A, 0.5)};border-radius:42% 58% 65% 35% / 45% 40% 60% 55%;`, L);
      ctx.tl.fromTo(blob, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'power3.out' }, t0);
      ctx.tl.to(blob, { borderRadius: '60% 40% 35% 65% / 55% 65% 35% 45%', duration: 2.0, ease: 'sine.inOut', yoyo: true, repeat: -1 }, t0 + 0.7);
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${cy}px;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${86 * U}px;line-height:1.08;color:${ink};opacity:0;`, box, esc(d.headline));
      fit(head, W - 170 * U, 86 * U, 44 * U);
      ctx.tl.to(head, { opacity: 1, duration: 0.6 }, t0 + 0.5);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.35 });
      return t0 + this.dur;
    },
  };

  // ============================================================= TEXT (3) -- no requires

  // Headline text scrolls continuously left like a marquee/ticker band, then decelerates to a stop
  // centered on screen -- a ticker-tape technique distinct from every other text scene.
  P['text-marquee-scroll'] = {
    family: 'text', label: 'Marquee stop', tags: { energy: 'medium' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const band = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);height:${110 * U}px;background:${rgba(look.A, 0.14)};border-top:${3 * U}px solid ${rgba(look.A, 0.4)};border-bottom:${3 * U}px solid ${rgba(look.A, 0.4)};display:flex;align-items:center;overflow:hidden;`, L);
      const row = el('div', `position:relative;white-space:nowrap;font-family:${look.display};font-weight:${look.dw};font-size:${72 * U}px;color:${ink};`, band, esc(d.headline));
      // Measure the rendered text so long headlines still land centered instead of clipping off the
      // right edge of the band (a fixed fractional offset silently clips longer strings).
      const rowW = row.getBoundingClientRect().width || W * 0.6;
      const startX = W, endX = (W - rowW) / 2;
      ctx.tl.fromTo(row, { x: startX }, { x: endX, duration: 1.1, ease: 'power3.out' }, t0 + 0.1);
      void H;
      ctx.sfx.push({ t: t0 + 0.1, k: 'whoosh', v: 0.4 }, { t: t0 + 1.2, k: 'tick', v: 0.3 });
      return t0 + this.dur;
    },
  };

  // Each letter of the headline drops in from above with a slight bounce, cascading left to right like
  // falling dominoes of individual letters -- distinct from text-domino's whole-word falls.
  P['text-letter-cascade'] = {
    family: 'text', label: 'Letter cascade', tags: { energy: 'high' }, dur: 3.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${86 * U}px;line-height:1.1;color:${ink};`, box, esc(d.headline));
      fit(head, W - 170 * U, 86 * U, 44 * U);
      const text = head.textContent; head.textContent = '';
      const letters = [...text].map((ch) => {
        const span = el('span', `display:inline-block;`, head, ch === ' ' ? '\u00A0' : esc(ch));
        return span;
      });
      letters.forEach((sp, i) => {
        ctx.tl.fromTo(sp, { y: -80 * U, opacity: 0, rotation: -15 }, { y: 0, opacity: 1, rotation: 0, duration: 0.45, ease: 'bounce.out' }, t0 + i * 0.035);
      });
      ctx.sfx.push({ t: t0, k: 'tick', v: 0.3 });
      void H;
      return t0 + this.dur;
    },
  };

  // A highlighter-marker bar sweeps under each word of the headline left to right, like text being
  // highlighted in a notebook -- a highlight-sweep technique distinct from text-redact's full cover bar.
  P['text-highlight-sweep'] = {
    family: 'text', label: 'Highlight sweep', tags: { energy: 'calm' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const wrap = el('div', `position:relative;display:inline-block;`, box);
      const head = el('div', `position:relative;font-family:${look.display};font-weight:${look.dw};font-size:${80 * U}px;line-height:1.1;color:${ink};z-index:1;`, wrap, esc(d.headline));
      fit(head, W - 170 * U, 80 * U, 42 * U);
      const bar = el('div', `position:absolute;left:0;top:28%;height:44%;width:0%;background:${rgba(look.A, 0.55)};border-radius:${6 * U}px;z-index:0;`, wrap);
      ctx.tl.to(bar, { width: '100%', duration: 0.9, ease: 'power2.inOut' }, t0 + 0.3);
      if (d.sub) {
        const sub = el('div', `margin-top:${20 * U}px;font-family:${look.ui};font-weight:600;font-size:${28 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.65)};opacity:0;`, box, esc(d.sub));
        ctx.tl.to(sub, { opacity: 1, duration: 0.4 }, t0 + 1.2);
      }
      ctx.sfx.push({ t: t0 + 0.3, k: 'whoosh', v: 0.3 });
      void H;
      return t0 + this.dur;
    },
  };

  // ============================================================= PHOTO (3) -- product ad, requires photosMin:1

  // The photo sits inside a polaroid-style white-bordered card that drops in with a slight tilt and a
  // hand-written-style caption beneath it -- a tactile, personal-brand product-shot distinct from any
  // existing frame/tilt/crop treatment.
  P['photo-polaroid-stack'] = {
    family: 'photo', label: 'Polaroid drop', tags: { energy: 'calm' }, dur: 4.0, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const w = W * 0.62, h = w * 1.18, cx = W / 2, cy = H * 0.42;
      const card = el('div', `position:absolute;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;background:#FFFFFF;padding:${18 * U}px ${18 * U}px ${70 * U}px;box-shadow:0 ${30 * U}px ${60 * U}px rgba(0,0,0,.4);`, L);
      el('div', `width:100%;height:${w - 36 * U}px;background:url("${d.img}") 50% 50%/cover;`, card);
      if (d.headline) {
        const cap = el('div', `margin-top:${18 * U}px;text-align:center;font-family:${look.display};font-weight:600;font-size:${34 * U}px;color:#222;`, card, esc(d.headline));
        fit(cap, w - 40 * U, 34 * U, 20 * U);
      }
      ctx.tl.fromTo(card, { y: -100 * U, rotation: -6, opacity: 0 }, { y: 0, rotation: 4, opacity: 1, duration: 0.7, ease: 'power3.out' }, t0 + 0.1);
      void ink;
      ctx.sfx.push({ t: t0 + 0.1, k: 'whoosh', v: 0.4 }, { t: t0 + 0.75, k: 'impact', v: 0.3 });
      return t0 + this.dur;
    },
  };

  // The photo reveals through a growing circular mask that starts as a small dot and expands to fill a
  // framed circle, with a thin ring accent -- a porthole/lens motif distinct from photo-spotlight-crop's
  // full-bleed iris (this stays a fixed circular frame, not full width).
  P['photo-circle-mask'] = {
    family: 'photo', label: 'Circle porthole', tags: { energy: 'medium' }, dur: 3.8, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const R = W * 0.36, cx = W / 2, cy = H * 0.38;
      const ring = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${R * 2 + 16 * U}px;height:${R * 2 + 16 * U}px;margin:${-(R + 8 * U)}px 0 0 ${-(R + 8 * U)}px;border-radius:50%;border:${6 * U}px solid ${look.A};`, L);
      const photo = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${R * 2}px;height:${R * 2}px;margin:${-R}px 0 0 ${-R}px;border-radius:50%;background:url("${d.img}") 50% 50%/cover;`, L);
      ctx.tl.fromTo(ring, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.8)' }, t0 + 0.1);
      ctx.tl.fromTo(photo, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(1.6)' }, t0 + 0.15);
      if (d.kicker) {
        const k = el('div', `position:absolute;left:0;right:0;top:${cy - R - 90 * U}px;text-align:center;font-family:${look.ui};font-weight:800;font-size:${24 * U}px;letter-spacing:.22em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, L, esc(d.kicker));
        ctx.tl.to(k, { opacity: 1, duration: 0.4 }, t0 + 0.5);
      }
      if (d.headline) {
        const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${cy + R + 50 * U}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${46 * U}px;color:${ink};opacity:0;`, L, esc(d.headline));
        fit(cap, W - 160 * U, 46 * U, 26 * U);
        ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      }
      ctx.sfx.push({ t: t0 + 0.1, k: 'pop', v: 0.4 });
      return t0 + this.dur;
    },
  };

  // The photo slides in from off-screen as a full panel, overshoots slightly, then settles -- a direct,
  // confident single-panel slide distinct from the Ken Burns/parallax/tilt treatments (no zoom or pan,
  // pure directional entrance).
  P['photo-slide-panel'] = {
    family: 'photo', label: 'Slide panel', tags: { energy: 'high' }, dur: 3.6, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const panel = el('div', `position:absolute;left:0;right:0;top:${H * 0.16}px;height:${H * 0.56}px;overflow:hidden;background:url("${d.img}") 50% 50%/cover;`, L);
      ctx.tl.fromTo(panel, { xPercent: -100 }, { xPercent: 0, duration: 0.65, ease: 'back.out(1.3)' }, t0 + 0.1);
      if (d.kicker) {
        const k = el('div', `position:absolute;left:${60 * U}px;top:${H * 0.16 + 24 * U}px;background:${look.A};color:${on(look.A)};padding:${10 * U}px ${20 * U}px;border-radius:${10 * U}px;font-family:${look.ui};font-weight:800;font-size:${22 * U}px;text-transform:uppercase;letter-spacing:.1em;opacity:0;`, L, esc(d.kicker));
        ctx.tl.to(k, { opacity: 1, duration: 0.4 }, t0 + 0.6);
      }
      if (d.headline) {
        const cap = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:${H * 0.16 + H * 0.56 + 40 * U}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${48 * U}px;color:${ink};opacity:0;`, L, esc(d.headline));
        fit(cap, W - 140 * U, 48 * U, 28 * U);
        ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      }
      ctx.sfx.push({ t: t0 + 0.1, k: 'whoosh', v: 0.5 }, { t: t0 + 0.6, k: 'impact', v: 0.25 });
      return t0 + this.dur;
    },
  };

  // ============================================================= INFO (3) -- promotional offers / animated infographics

  // Each feature appears as a rounded pill badge, badges flowing in left to right on a single wrapping
  // row -- a compact horizontal badge-row distinct from the tile-grid and timeline info scenes.
  P['info-badge-row'] = {
    family: 'info', label: 'Badge row', tags: { energy: 'medium' }, dur: 3.8, requires: { featuresMin: 3 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const items = (d.items || []).slice(0, 5);
      if (d.headline) {
        const head = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.3}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${52 * U}px;line-height:1.1;color:${ink};`, L, esc(d.headline));
        fit(head, W - 140 * U, 52 * U, 30 * U);
      }
      const row = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:${H * 0.46}px;display:flex;flex-wrap:wrap;gap:${14 * U}px;justify-content:center;`, L);
      items.forEach((it, i) => {
        const pill = el('div', `padding:${16 * U}px ${28 * U}px;border-radius:999px;background:${look.A};color:${on(look.A)};font-family:${look.ui};font-weight:800;font-size:${28 * U}px;`, row, esc(it));
        ctx.tl.fromTo(pill, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.2)' }, t0 + 0.4 + i * 0.15);
        ctx.sfx.push({ t: t0 + 0.4 + i * 0.15, k: 'pop', v: 0.3 });
      });
      return t0 + this.dur;
    },
  };

  // A large strikethrough old price animates out while a bold new price slashes in beneath it -- a
  // discount-callout technique distinct from the stamp/spotlight/ticket price scenes already built.
  P['info-price-slash'] = {
    family: 'info', label: 'Price slash', tags: { energy: 'high' }, dur: 3.4, requires: { price: true },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cy = H * 0.4;
      const stack = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${cy}px;transform:translateY(-50%);text-align:center;`, L);
      if (d.label) el('div', `font-family:${look.ui};font-weight:800;font-size:${26 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.65)};`, stack, esc(d.label));
      const row = el('div', `display:flex;align-items:baseline;justify-content:center;gap:${20 * U}px;margin-top:${10 * U}px;`, stack);
      if (d.oldPrice || d.price) {
        const old = el('div', `position:relative;font-family:${look.ui};font-weight:700;font-size:${44 * U}px;color:${rgba(ink, 0.5)};`, row, esc(d.oldPrice || d.price));
        const strike = el('div', `position:absolute;left:-4%;right:-4%;top:50%;height:${5 * U}px;background:${rgba(ink, 0.6)};transform:scaleX(0);transform-origin:0% 50%;`, old);
        ctx.tl.to(strike, { scaleX: 1, duration: 0.35, ease: 'power2.out' }, t0 + 0.3);
      }
      const price = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${72 * U}px;color:${look.A};opacity:0;transform:scale(0.7) rotate(-6deg);`, row, esc(d.price || ''));
      fit(price, W - 220 * U, 72 * U, 40 * U);
      ctx.tl.to(price, { opacity: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2)' }, t0 + 0.6);
      if (d.cta) {
        const cta = el('div', `margin-top:${26 * U}px;font-family:${look.ui};font-weight:700;font-size:${28 * U}px;letter-spacing:.14em;text-transform:uppercase;color:${rgba(ink, 0.75)};opacity:0;`, stack, esc(d.cta));
        ctx.tl.to(cta, { opacity: 1, duration: 0.4 }, t0 + 1.1);
      }
      ctx.sfx.push({ t: t0 + 0.3, k: 'click', v: 0.35 }, { t: t0 + 0.6, k: 'impact', v: 0.45 });
      return t0 + this.dur;
    },
  };

  // Features appear as numbered flash-cards that flip over one at a time in a horizontal row, each
  // settling into place -- an infographic-like sequence distinct from the bar/icon-grid info scenes.
  P['info-flashcards'] = {
    family: 'info', label: 'Flashcard row', tags: { energy: 'medium' }, dur: 4.2, requires: { featuresMin: 3 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const items = (d.items || []).slice(0, 3);
      if (d.headline) {
        const head = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.16}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${48 * U}px;line-height:1.1;color:${ink};`, L, esc(d.headline));
        fit(head, W - 140 * U, 48 * U, 28 * U);
      }
      const gap = 16 * U, cardW = (W - 140 * U - gap * 2) / 3, cardH = H * 0.3;
      items.forEach((it, i) => {
        const x = 70 * U + i * (cardW + gap), y = H * 0.32;
        const card = el('div', `position:absolute;left:${x}px;top:${y}px;width:${cardW}px;height:${cardH}px;border-radius:${18 * U}px;background:${look.A};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:${16 * U}px;text-align:center;`, L);
        el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${48 * U}px;color:${on(look.A)};opacity:.5;`, card, String(i + 1));
        const lab = el('div', `margin-top:${10 * U}px;font-family:${look.ui};font-weight:700;font-size:${26 * U}px;color:${on(look.A)};`, card, esc(it));
        fit(lab, cardW - 30 * U, 26 * U, 16 * U);
        ctx.tl.fromTo(card, { rotationY: 180, opacity: 0 }, { rotationY: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, t0 + 0.4 + i * 0.22);
        ctx.sfx.push({ t: t0 + 0.4 + i * 0.22, k: 'click', v: 0.35 });
      });
      return t0 + this.dur;
    },
  };

  // ============================================================= ENDING (3) -- brand identity

  // A soft pulsing glow breathes behind the brand name, like a heartbeat/live indicator -- a quiet,
  // ambient brand close distinct from every high-energy sticker/ribbon/scanline ending.
  P['end-pulse-glow'] = {
    family: 'ending', label: 'Pulse glow', tags: { energy: 'calm' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const glow = el('div', `position:absolute;left:50%;top:50%;width:${W * 0.9}px;height:${W * 0.9}px;margin:${-W * 0.45}px 0 0 ${-W * 0.45}px;border-radius:50%;background:radial-gradient(circle, ${rgba(look.A, 0.35)}, transparent 70%);`, L);
      ctx.tl.fromTo(glow, { scale: 0.7, opacity: 0.4 }, { scale: 1.08, opacity: 0.8, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }, t0);
      const stack = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${72 * U}px;line-height:1.1;color:${ink};opacity:0;`, stack, esc(d.name || ''));
      fit(name, W - 160 * U, 72 * U, 36 * U);
      ctx.tl.to(name, { opacity: 1, duration: 0.6 }, t0 + 0.3);
      if (d.cta) {
        const cta = el('div', `margin-top:${18 * U}px;font-family:${look.ui};font-weight:700;font-size:${28 * U}px;letter-spacing:.16em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, stack, esc(d.cta));
        ctx.tl.to(cta, { opacity: 1, duration: 0.5 }, t0 + 0.9);
      }
      void H;
      ctx.sfx.push({ t: t0 + 0.3, k: 'chime', v: 0.35 });
      return t0 + this.dur;
    },
  };

  // A card flips over like a coin to reveal the brand name on its reverse face -- a flip-reveal close
  // distinct from end-sticker-pop's elastic scale-in and end-split-reveal's sliding panels.
  P['end-card-flip'] = {
    family: 'ending', label: 'Card flip', tags: { energy: 'medium' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const w = W * 0.68, h = H * 0.3, cx = W / 2, cy = H * 0.42;
      const card = el('div', `position:absolute;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;border-radius:${24 * U}px;background:${look.A};display:flex;align-items:center;justify-content:center;text-align:center;padding:0 ${30 * U}px;box-shadow:0 ${24 * U}px ${50 * U}px rgba(0,0,0,.35);`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${54 * U}px;line-height:1.1;color:${on(look.A)};`, card, esc(d.name || ''));
      fit(name, w - 70 * U, 54 * U, 28 * U);
      ctx.tl.fromTo(card, { rotationY: -100, opacity: 0 }, { rotationY: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }, t0 + 0.15);
      void ink;
      if (d.cta) {
        const cta = el('div', `position:absolute;left:0;right:0;top:${cy + h / 2 + 40 * U}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${28 * U}px;letter-spacing:.14em;text-transform:uppercase;color:${rgba(inkOn(ctx, L.dataset.kind), 0.75)};opacity:0;`, L, esc(d.cta));
        ctx.tl.to(cta, { opacity: 1, duration: 0.4 }, t0 + 0.9);
      }
      ctx.sfx.push({ t: t0 + 0.15, k: 'whoosh', v: 0.4 }, { t: t0 + 0.8, k: 'chime', v: 0.35 });
      return t0 + this.dur;
    },
  };

  // Confetti pieces fall and settle at the bottom of the frame as the brand name fades in above them --
  // a quieter, settling confetti close distinct from open-confetti-burst's explosive outward entrance.
  P['end-confetti-settle'] = {
    family: 'ending', label: 'Confetti settle', tags: { energy: 'medium' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const rand = seeded((ctx.salt || 'e').length * 53 + 11);
      for (let i = 0; i < 20; i++) {
        const x = rand() * W, size = (10 + rand() * 12) * U, tone = i % 2 ? look.A : mix(look.A, '#FFFFFF', 0.4);
        const piece = el('div', `position:absolute;left:${x}px;top:${-40 * U}px;width:${size}px;height:${size}px;background:${tone};border-radius:${rand() > 0.5 ? '50%' : '2px'};`, L);
        ctx.tl.to(piece, { top: H * (0.72 + rand() * 0.15), rotation: rand() * 360, duration: 1.0 + rand() * 0.6, ease: 'power1.in' }, t0 + rand() * 0.4);
      }
      const stack = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.38}px;text-align:center;`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${74 * U}px;line-height:1.1;color:${ink};opacity:0;`, stack, esc(d.name || ''));
      fit(name, W - 160 * U, 74 * U, 36 * U);
      ctx.tl.to(name, { opacity: 1, duration: 0.6 }, t0 + 0.6);
      if (d.cta) {
        const cta = el('div', `margin-top:${18 * U}px;font-family:${look.ui};font-weight:700;font-size:${28 * U}px;letter-spacing:.16em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, stack, esc(d.cta));
        ctx.tl.to(cta, { opacity: 1, duration: 0.5 }, t0 + 1.1);
      }
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.3 }, { t: t0 + 0.6, k: 'chime', v: 0.4 });
      return t0 + this.dur;
    },
  };
})();
