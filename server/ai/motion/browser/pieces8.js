/* Animora Motion pieces, batch 8: first new-scene batch for the dynamic registry (server/ai/pieces/registry.js).
   Each piece below is auto-discovered by name + its inline family/tags/dur/requires -- nothing here needs any
   change to compose.js or index.js to become selectable. Needs pieces.js + atoms.js (+ registry.js server-side). */
(function () {
  'use strict';
  const P = window.PIECES, X = window.PIECE_UTILS;
  const { el, sv, esc, rgba, mix, on, inkOn, ez, drive, chars, fit, seeded } = X;
  const cardBg = (ctx, L, ink) => L.dataset.kind === 'brand' ? (ink === '#111114' ? 'rgba(255,255,255,.94)' : 'rgba(0,0,0,.4)') : (L.dataset.kind === 'light' ? '#FFFFFF' : rgba('#FFFFFF', 0.08));
  const fillColor = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? ink : look.A;
  const onFill = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? (ink === '#111114' ? '#F6F5F8' : '#111114') : on(look.A);

  // ============================================================= OPENERS (3)

  // Abstract geometric: triangular facets fly in from off-frame and settle into a faceted backdrop
  // behind the headline -- a hard-edged, modern feel distinct from the soft blobs/rays already in use.
  P['open-prism'] = {
    family: 'opener', label: 'Prism facets', tags: { energy: 'high' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const rand = seeded((ctx.salt || 'x').length * 97 + 11);
      const n = 7;
      for (let i = 0; i < n; i++) {
        const cx = W * (0.15 + rand() * 0.7), cy = H * (0.2 + rand() * 0.5), s = (160 + rand() * 220) * U;
        const rot = -30 + rand() * 60, fromX = (i % 2 ? -1 : 1) * W * 0.9, fromY = (rand() - 0.5) * H * 0.6;
        const tone = i % 3 === 0 ? mix(look.A, '#FFFFFF', 0.3) : i % 3 === 1 ? look.A : mix(look.A, '#000000', 0.2);
        const tri = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;clip-path:polygon(50% 0%, 100% 100%, 0% 100%);background:${rgba(tone, 0.5)};`, L);
        ctx.tl.fromTo(tri, { x: fromX, y: fromY, rotation: rot - 60, opacity: 0 }, { x: 0, y: 0, rotation: rot, opacity: 1, duration: 0.9, ease: 'power3.out' }, t0 + i * 0.05);
      }
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${96 * U}px;line-height:1.08;color:${ink};text-shadow:0 ${8 * U}px ${30 * U}px rgba(0,0,0,.35);`, box, esc(d.headline));
      ctx.tl.fromTo(head, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.7)' }, t0 + 0.5);
      fit(head, W - 160 * U, 96 * U, 46 * U);
      if (d.sub) {
        const sub = el('div', `margin-top:${18 * U}px;font-family:${look.ui};font-weight:600;font-size:${32 * U}px;letter-spacing:.24em;text-transform:uppercase;color:${rgba(ink, 0.75)};`, box, esc(d.sub));
        ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 0.9);
      }
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.55 }, { t: t0 + 0.4, k: 'impact', v: 0.4 });
      return t0 + this.dur;
    },
  };

  // Kinetic typography: the headline types out character by character (monospace caret), then the whole
  // line slams to full size -- distinct from the existing scramble/glitch/typewriter beats, which don't
  // combine a type-on with a scale slam.
  P['open-typewriter-slam'] = {
    family: 'opener', label: 'Type then slam', tags: { energy: 'high' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${90 * U}px;right:${90 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const line = el('div', `display:inline-block;font-family:'Courier New',monospace;font-weight:700;font-size:${64 * U}px;color:${ink};`, box);
      const text = String(d.headline || '').replace(/\n/g, ' ');
      const typeDur = Math.min(1.3, 0.05 * text.length + 0.3);
      const cur = { i: 0 };
      ctx.tl.to(cur, {
        i: text.length, duration: typeDur, ease: 'none', snap: { i: 1 },
        onUpdate: () => { line.textContent = text.slice(0, cur.i) + (cur.i < text.length ? '\u258b' : ''); },
      }, t0 + 0.1);
      ctx.sfx.push({ t: t0 + 0.1, k: 'tick', v: 0.25 }, { t: t0 + typeDur + 0.15, k: 'impact', v: 0.55 });
      ctx.tl.set(line, { fontFamily: look.display, fontWeight: look.dw }, t0 + typeDur + 0.15);
      ctx.tl.fromTo(line, { scale: 1 }, { scale: 1.18, duration: 0.18, ease: 'power2.out' }, t0 + typeDur + 0.15);
      ctx.tl.to(line, { scale: 1, duration: 0.3, ease: 'power3.out' }, t0 + typeDur + 0.33);
      fit(line, W - 180 * U, 96 * U, 42 * U);
      if (d.sub) {
        const sub = el('div', `margin-top:${20 * U}px;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, box, esc(d.sub));
        ctx.tl.to(sub, { opacity: 1, duration: 0.4 }, t0 + typeDur + 0.5);
      }
      void H;
      return t0 + this.dur;
    },
  };

  // Abstract geometric: a radial burst of equalizer-style bars pulses outward then collapses behind the
  // headline card -- an audio/energy motif distinct from the rays/dots/rings burst already used on photo-pop.
  P['open-radial-bars'] = {
    family: 'opener', label: 'Radial bars', tags: { energy: 'high' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cx = W / 2, cy = H * 0.4, n = 28, R0 = W * 0.16;
      const rand = seeded((ctx.salt || 'y').length * 53 + 3);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, len = (60 + rand() * 140) * U;
        const bar = el('div', `position:absolute;left:${cx + Math.cos(a) * R0}px;top:${cy + Math.sin(a) * R0}px;width:${10 * U}px;height:${len}px;margin:${-len}px 0 0 ${-5 * U}px;transform-origin:50% 100%;border-radius:${5 * U}px;background:${rgba(look.A, 0.75)};transform:rotate(${(a * 180 / Math.PI) + 90}deg);`, L);
        ctx.tl.fromTo(bar, { scaleY: 0.2, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.5, ease: 'power2.out' }, t0 + (i % 7) * 0.03);
        ctx.tl.to(bar, { scaleY: 0.5 + rand() * 0.5, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 1 }, t0 + 0.6);
      }
      const card = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${cy}px;transform:translateY(-50%);text-align:center;`, L);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${86 * U}px;line-height:1.1;color:${ink};`, card, esc(d.headline));
      fit(head, W - 170 * U, 86 * U, 42 * U);
      ctx.tl.fromTo(card, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.8)' }, t0 + 0.3);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.5 }, { t: t0 + 0.6, k: 'pop', v: 0.4 });
      return t0 + this.dur;
    },
  };

  // ============================================================= TEXT (3)

  // Kinetic typography: words fall in like dominoes, alternating from left/right, each thudding to rest
  // slightly offset from the last -- distinct from the existing stagger/wave/bounce word treatments.
  P['text-domino'] = {
    family: 'text', label: 'Domino words', tags: { energy: 'medium' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const lines = Array.isArray(d.headline) ? d.headline : String(d.headline || '').split('\n');
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      lines.forEach((line, i) => {
        const row = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${84 * U}px;line-height:1.14;color:${ink};`, box, esc(line));
        fit(row, W - 160 * U, 84 * U, 40 * U);
        ctx.tl.fromTo(row, { x: (i % 2 ? 1 : -1) * W * 0.5, rotation: (i % 2 ? 1 : -1) * 14, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.6)' }, t0 + i * 0.22);
        ctx.sfx.push({ t: t0 + i * 0.22 + 0.4, k: 'impact', v: 0.35 });
      });
      if (d.sub) {
        const sub = el('div', `margin-top:${22 * U}px;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, box, esc(d.sub));
        ctx.tl.to(sub, { opacity: 1, duration: 0.4 }, t0 + lines.length * 0.22 + 0.3);
      }
      void H;
      return t0 + this.dur;
    },
  };

  // Kinetic typography: each word scales up from nothing with an elastic bounce, staggered on a shallow
  // diagonal so later words land slightly lower/right -- distinct from text-stack / text-marquee.
  P['text-counter-build'] = {
    family: 'text', label: 'Elastic build', tags: { energy: 'high' }, dur: 3.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const words = (Array.isArray(d.words) && d.words.length ? d.words : String(d.headline || '').split(/\s+/)).filter(Boolean).slice(0, 5);
      const box = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:${18 * U}px ${22 * U}px;padding:0 ${70 * U}px;`, L);
      words.forEach((w, i) => {
        const span = el('span', `font-family:${look.display};font-weight:${look.dw};font-size:${78 * U}px;color:${i % 2 ? look.A : ink};transform:translateY(${(i % 3) * 10 * U}px);`, box, esc(w));
        ctx.tl.fromTo(span, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'elastic.out(1,0.55)' }, t0 + i * 0.14);
        ctx.sfx.push({ t: t0 + i * 0.14 + 0.1, k: 'pop', v: 0.4 });
      });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // A sweeping redaction bar covers the line then slides off to reveal it clean underneath -- a
  // mask/reveal technique (not an opacity fade) distinct from text-mask's gradient wipe.
  P['text-redact'] = {
    family: 'text', label: 'Redact reveal', tags: { energy: 'medium' }, dur: 3.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${90 * U}px;right:${90 * U}px;top:50%;transform:translateY(-50%);text-align:center;overflow:visible;`, L);
      const wrap = el('div', `position:relative;display:inline-block;`, box);
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${88 * U}px;line-height:1.12;color:${ink};`, wrap, esc(d.headline));
      fit(head, W - 180 * U, 88 * U, 42 * U);
      const bar = el('div', `position:absolute;left:${-20 * U}px;right:${-20 * U}px;top:0;bottom:0;background:${look.A};border-radius:${10 * U}px;`, wrap);
      ctx.tl.set(bar, { scaleX: 1, transformOrigin: '0% 50%' }, t0);
      ctx.tl.fromTo(head, { opacity: 0 }, { opacity: 1, duration: 0.01 }, t0);
      ctx.tl.to(bar, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.6, ease: 'power3.inOut' }, t0 + 0.55);
      ctx.sfx.push({ t: t0 + 0.55, k: 'swipe' in {} ? 'whoosh' : 'whoosh', v: 0.5 });
      if (d.sub) {
        const sub = el('div', `margin-top:${20 * U}px;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, box, esc(d.sub));
        ctx.tl.to(sub, { opacity: 1, duration: 0.4 }, t0 + 1.2);
      }
      void H;
      return t0 + this.dur;
    },
  };

  // ============================================================= PHOTO (3) -- all single-image, generic {img, kicker, headline} contract

  // A diagonal clip-path reveals the photo on one side while a solid color panel (not a card) holds the
  // caption on the other -- a Ken-Burns pan plus a hard diagonal split, distinct from photo-split's card layering.
  P['photo-ken-burns-split'] = {
    family: 'photo', label: 'Ken Burns split', tags: { energy: 'medium' }, dur: 4.2, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const photo = el('div', `position:absolute;inset:0;clip-path:polygon(38% 0,100% 0,100% 100%,0 100%);background:url("${d.img}") 50% 50%/cover;`, L);
      ctx.tl.fromTo(photo, { scale: 1.25, x: -20 * U }, { scale: 1.05, x: 0, duration: 4.0, ease: 'none' }, t0);
      const panel = el('div', `position:absolute;left:0;top:0;bottom:0;width:40%;background:${look.dark ? 'rgba(10,10,14,.92)' : look.A};`, L);
      ctx.tl.fromTo(panel, { xPercent: -100 }, { xPercent: 0, duration: 0.7, ease: 'power3.out' }, t0);
      const textCol = look.dark ? '#F6F5F8' : on(look.A);
      if (d.kicker) {
        const kick = el('div', `position:absolute;left:${34 * U}px;top:32%;font-family:${look.ui};font-weight:800;font-size:${24 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(textCol, 0.85)};width:28%;`, L, esc(d.kicker));
        ctx.tl.fromTo(kick, { opacity: 0, y: 14 * U }, { opacity: 1, y: 0, duration: 0.5 }, t0 + 0.4);
      }
      const head = el('div', `position:absolute;left:${34 * U}px;top:40%;width:28%;font-family:${look.display};font-weight:${look.dw};font-size:${48 * U}px;line-height:1.1;color:${textCol};`, L, esc(d.headline || ''));
      fit(head, W * 0.32, 48 * U, 26 * U);
      ctx.tl.fromTo(head, { opacity: 0, y: 18 * U }, { opacity: 1, y: 0, duration: 0.55 }, t0 + 0.55);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.5 });
      void ink;
      return t0 + this.dur;
    },
  };

  // The photo swings in on a 3D tilt (rotateY) like a door, with a corner light-sweep highlight crossing
  // it once it settles -- distinct from the existing photo-tilt pan and photo-pop burst.
  P['photo-tilt-reveal'] = {
    family: 'photo', label: 'Tilt door reveal', tags: { energy: 'medium' }, dur: 3.8, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const w = W * 0.72, h = H * 0.5, cx = W / 2, cy = H * 0.42;
      const stage = el('div', `position:absolute;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;perspective:${1400 * U}px;`, L);
      const card = el('div', `position:absolute;inset:0;border-radius:${28 * U}px;overflow:hidden;box-shadow:0 ${30 * U}px ${60 * U}px rgba(0,0,0,.4);background:url("${d.img}") 50% 50%/cover;transform-origin:0% 50%;`, stage);
      ctx.tl.fromTo(card, { rotationY: -100, opacity: 0 }, { rotationY: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }, t0 + 0.1);
      const sweep = el('div', `position:absolute;inset:0;border-radius:${28 * U}px;overflow:hidden;background:linear-gradient(115deg, transparent 40%, ${rgba('#FFFFFF', 0.5)} 50%, transparent 60%);`, card);
      ctx.tl.fromTo(sweep, { xPercent: -140 }, { xPercent: 140, duration: 0.8, ease: 'power2.inOut' }, t0 + 1.1);
      if (d.kicker || d.headline) {
        const cap = el('div', `position:absolute;left:0;right:0;bottom:${-70 * U}px;text-align:center;opacity:0;`, stage);
        if (d.kicker) el('div', `font-family:${look.ui};font-weight:800;font-size:${24 * U}px;letter-spacing:.22em;text-transform:uppercase;color:${rgba(ink, 0.7)};`, cap, esc(d.kicker));
        const h2 = el('div', `margin-top:${6 * U}px;font-family:${look.display};font-weight:${look.dw};font-size:${40 * U}px;color:${ink};`, cap, esc(d.headline || ''));
        fit(h2, W - 160 * U, 40 * U, 26 * U);
        ctx.tl.fromTo(cap, { opacity: 0, y: 12 * U }, { opacity: 1, y: 0, duration: 0.5 }, t0 + 1.0);
      }
      ctx.sfx.push({ t: t0 + 0.1, k: 'whoosh', v: 0.5 }, { t: t0 + 1.1, k: 'chime', v: 0.3 });
      void H;
      return t0 + this.dur;
    },
  };

  // The photo arrives as a flat frame that flips 180deg on its vertical axis like a playing card, landing
  // face-on -- a true flip rather than a tilt/pan, distinct from both photo-tilt-reveal and photo-frame.
  P['photo-frame-spin'] = {
    family: 'photo', label: 'Frame flip', tags: { energy: 'medium' }, dur: 3.6, requires: { photosMin: 1 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const w = W * 0.62, h = w * 1.15, cx = W / 2, cy = H * 0.44;
      const stage = el('div', `position:absolute;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;perspective:${1600 * U}px;`, L);
      const back = el('div', `position:absolute;inset:0;border-radius:${20 * U}px;background:${look.A};box-shadow:0 ${26 * U}px ${56 * U}px rgba(0,0,0,.4);`, stage);
      const front = el('div', `position:absolute;inset:${14 * U}px;border-radius:${14 * U}px;overflow:hidden;background:url("${d.img}") 50% 50%/cover;backface-visibility:hidden;`, back);
      ctx.tl.fromTo(back, { rotationY: -180, scale: 0.7, opacity: 0 }, { rotationY: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out' }, t0 + 0.1);
      ctx.sfx.push({ t: t0 + 0.1, k: 'whoosh', v: 0.5 }, { t: t0 + 1.0, k: 'pop', v: 0.4 });
      if (d.headline) {
        const cap = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;bottom:${50 * U}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${42 * U}px;color:${ink};opacity:0;`, L, esc(d.headline));
        fit(cap, W - 160 * U, 42 * U, 26 * U);
        ctx.tl.to(cap, { opacity: 1, y: 0, duration: 0.5 }, t0 + 1.1);
      }
      void front; void H;
      return t0 + this.dur;
    },
  };

  // ============================================================= INFO (4) -- all declare `requires` so compose.js's gated slots pick them up

  // Checklist-style info, shown as a vertical timeline: a line draws down the left edge, each feature
  // lands as a numbered stop on it -- distinct from info-checks' simple list and info-tiles' grid.
  P['info-timeline'] = {
    family: 'info', label: 'Feature timeline', tags: { energy: 'medium' }, dur: 4.2, requires: { featuresMin: 3 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const items = (d.items || []).slice(0, 4);
      if (d.headline) {
        const head = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.1}px;font-family:${look.display};font-weight:${look.dw};font-size:${46 * U}px;line-height:1.1;color:${ink};`, L, esc(d.headline));
        fit(head, W - 140 * U, 46 * U, 28 * U);
      }
      const top = H * 0.26, bottom = H * 0.86, lineX = 110 * U;
      const line = el('div', `position:absolute;left:${lineX}px;top:${top}px;width:${4 * U}px;height:${bottom - top}px;background:${rgba(ink, 0.18)};transform-origin:50% 0%;`, L);
      ctx.tl.fromTo(line, { scaleY: 0 }, { scaleY: 1, duration: 0.8, ease: 'power2.out' }, t0 + 0.3);
      const step = (bottom - top) / items.length;
      items.forEach((it, i) => {
        const y = top + step * i + step * 0.25;
        const dot = el('div', `position:absolute;left:${lineX}px;top:${y}px;width:${30 * U}px;height:${30 * U}px;margin:${-15 * U}px 0 0 ${-15 * U}px;border-radius:50%;background:${look.A};display:flex;align-items:center;justify-content:center;font-family:${look.ui};font-weight:800;font-size:${18 * U}px;color:${on(look.A)};`, L, String(i + 1));
        const row = el('div', `position:absolute;left:${lineX + 36 * U}px;right:${50 * U}px;top:${y}px;transform:translateY(-50%);font-family:${look.ui};font-weight:700;font-size:${30 * U}px;color:${ink};`, L, esc(it));
        fit(row, W - lineX - 100 * U, 30 * U, 20 * U);
        ctx.tl.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, t0 + 0.5 + i * 0.3);
        ctx.tl.fromTo(row, { opacity: 0, x: -16 * U }, { opacity: 1, x: 0, duration: 0.4 }, t0 + 0.55 + i * 0.3);
        ctx.sfx.push({ t: t0 + 0.5 + i * 0.3, k: 'tick', v: 0.35 });
      });
      return t0 + this.dur;
    },
  };

  // Features orbit around a central hub, then each settles outward onto its own label -- a satellite
  // layout distinct from info-badges/info-tiles' static grids.
  P['info-orbit-features'] = {
    family: 'info', label: 'Orbit features', tags: { energy: 'medium' }, dur: 4.4, requires: { featuresMin: 3 },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const items = (d.items || []).slice(0, 4);
      const cx = W / 2, cy = H * 0.42, R = W * 0.3;
      const hub = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${100 * U}px;height:${100 * U}px;margin:${-50 * U}px 0 0 ${-50 * U}px;border-radius:50%;background:${look.A};box-shadow:0 ${14 * U}px ${30 * U}px rgba(0,0,0,.3);`, L);
      ctx.tl.fromTo(hub, { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, t0 + 0.1);
      if (d.headline) {
        const hub2 = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${90 * U}px;transform:translate(-50%,-50%);text-align:center;font-family:${look.ui};font-weight:800;font-size:${16 * U}px;color:${on(look.A)};`, L, esc((d.headline || '').slice(0, 2).toUpperCase()));
        void hub2;
      }
      items.forEach((it, i) => {
        const a = (-90 + i * (360 / items.length)) * Math.PI / 180;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        const orbit = el('div', `position:absolute;left:${cx}px;top:${cy}px;width:${14 * U}px;height:${14 * U}px;margin:${-7 * U}px 0 0 ${-7 * U}px;border-radius:50%;background:${rgba(look.A, 0.7)};`, L);
        ctx.tl.fromTo(orbit, { x: 0, y: 0, opacity: 0 }, { x: x - cx, y: y - cy, opacity: 1, duration: 0.6, ease: 'power3.out' }, t0 + 0.5 + i * 0.22);
        const label = el('div', `position:absolute;left:${x}px;top:${y + 20 * U}px;transform:translate(-50%,0);width:${W * 0.22}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${24 * U}px;color:${ink};opacity:0;`, L, esc(it));
        fit(label, W * 0.24, 24 * U, 16 * U);
        ctx.tl.to(label, { opacity: 1, duration: 0.4 }, t0 + 0.8 + i * 0.22);
        ctx.sfx.push({ t: t0 + 0.5 + i * 0.22, k: 'pop', v: 0.35 });
      });
      return t0 + this.dur;
    },
  };

  // A spotlight cone sweeps down and lands on the price card, as if picked out on a stage -- a lighting
  // technique distinct from info-price's plain reveal and info-tag's pill.
  P['info-price-spotlight'] = {
    family: 'info', label: 'Price spotlight', tags: { energy: 'medium' }, dur: 3.6, requires: { price: true },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cx = W / 2, cy = H * 0.46;
      const cone = el('div', `position:absolute;left:${cx}px;top:${-40 * U}px;width:${W * 1.4}px;height:${H * 0.9}px;margin:0 0 0 ${-W * 0.7}px;clip-path:polygon(46% 0,54% 0,78% 100%,22% 100%);background:${rgba('#FFFFFF', 0.14)};`, L);
      ctx.tl.fromTo(cone, { opacity: 0, scaleY: 0.6, transformOrigin: '50% 0%' }, { opacity: 1, scaleY: 1, duration: 0.6, ease: 'power2.out' }, t0);
      const card = el('div', `position:absolute;left:${cx}px;top:${cy}px;transform:translate(-50%,-50%);padding:${44 * U}px ${60 * U}px;border-radius:${30 * U}px;background:${cardBg(ctx, L, ink)};text-align:center;`, L);
      if (d.label) el('div', `font-family:${look.ui};font-weight:800;font-size:${24 * U}px;letter-spacing:.18em;text-transform:uppercase;color:${rgba(fillColor(ctx, L, ink, look), 0.9)};`, card, esc(d.label));
      const price = el('div', `margin-top:${10 * U}px;font-family:${look.display};font-weight:${look.dw};font-size:${84 * U}px;color:${onFill(ctx, L, ink, look)};white-space:nowrap;`, card, esc(d.price || ''));
      fit(price, W * 0.6, 84 * U, 40 * U);
      ctx.tl.fromTo(card, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.9)' }, t0 + 0.35);
      if (d.cta) {
        const cta = el('div', `margin-top:${18 * U}px;display:inline-block;padding:${14 * U}px ${34 * U}px;border-radius:999px;background:${fillColor(ctx, L, ink, look)};color:${onFill(ctx, L, ink, look)};font-family:${look.ui};font-weight:700;font-size:${26 * U}px;`, card, esc(d.cta));
        ctx.tl.fromTo(cta, { opacity: 0, y: 10 * U }, { opacity: 1, y: 0, duration: 0.4 }, t0 + 0.85);
      }
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.4 }, { t: t0 + 0.35, k: 'chime', v: 0.5 });
      return t0 + this.dur;
    },
  };

  // A torn ticket-stub shape drops in and the price punches through its perforated edge -- a physical,
  // tactile metaphor distinct from the plain pill/card price treatments already in the pool.
  P['info-price-ticket'] = {
    family: 'info', label: 'Price ticket', tags: { energy: 'medium' }, dur: 3.6, requires: { price: true },
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const w = W * 0.62, h = H * 0.3, cx = W / 2, cy = H * 0.46;
      const notch = `radial-gradient(circle ${16 * U}px at 0% 50%, transparent ${16 * U}px, #000 ${16.5 * U}px), radial-gradient(circle ${16 * U}px at 100% 50%, transparent ${16 * U}px, #000 ${16.5 * U}px)`;
      const stub = el('div', `position:absolute;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;border-radius:${18 * U}px;background:${look.dark ? '#1B1B20' : '#FFFFFF'};-webkit-mask-image:${notch};mask-image:${notch};-webkit-mask-composite:source-in;mask-composite:intersect;box-shadow:0 ${24 * U}px ${50 * U}px rgba(0,0,0,.35);`, L);
      ctx.tl.fromTo(stub, { rotation: -8, y: -H * 0.5, opacity: 0 }, { rotation: 0, y: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' }, t0 + 0.15);
      const perf = el('div', `position:absolute;left:${cx}px;top:${cy - h / 2 + 10 * U}px;width:0;height:${h - 20 * U}px;border-left:${3 * U}px dashed ${rgba(ink, 0.3)};`, L);
      ctx.tl.fromTo(perf, { opacity: 0 }, { opacity: 1, duration: 0.4 }, t0 + 0.5);
      const left = el('div', `position:absolute;left:${cx - w / 2}px;top:${cy}px;width:${w * 0.46}px;transform:translateY(-50%);text-align:center;font-family:${look.ui};font-weight:800;font-size:${22 * U}px;letter-spacing:.14em;text-transform:uppercase;color:${rgba(ink, 0.8)};`, L, esc(d.label || 'Offer'));
      fit(left, w * 0.4, 22 * U, 16 * U);
      const right = el('div', `position:absolute;left:${cx + w * 0.04}px;top:${cy}px;width:${w * 0.46}px;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${56 * U}px;color:${ink};`, L, esc(d.price || ''));
      fit(right, w * 0.42, 56 * U, 30 * U);
      ctx.tl.fromTo([left, right], { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.1 }, t0 + 0.7);
      ctx.sfx.push({ t: t0 + 0.15, k: 'whoosh', v: 0.5 }, { t: t0 + 0.7, k: 'chime', v: 0.4 });
      return t0 + this.dur;
    },
  };

  // ============================================================= ENDING (3) -- contract {name, cta, phone, where}

  // A warm gradient horizon line rises behind the wordmark -- quiet, brand-forward close with no card or
  // button chrome, distinct from the busier particle/stamp/confetti endings already in the pool.
  P['end-horizon'] = {
    family: 'ending', label: 'Horizon brand', tags: { energy: 'calm' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const sky = el('div', `position:absolute;inset:0;background:linear-gradient(180deg, ${rgba(look.A, 0.25)} 0%, transparent 55%);`, L);
      const sun = el('div', `position:absolute;left:50%;top:${H * 0.56}px;width:${W * 0.5}px;height:${W * 0.5}px;margin:${-W * 0.25}px 0 0 ${-W * 0.25}px;border-radius:50%;background:radial-gradient(circle, ${mix(look.A, '#FFFFFF', 0.3)}, ${look.A});`, L);
      const horizon = el('div', `position:absolute;left:0;right:0;top:${H * 0.56}px;height:${4 * U}px;background:${ink};opacity:.5;`, L);
      ctx.tl.fromTo(sun, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.0, ease: 'power2.out' }, t0);
      ctx.tl.fromTo(horizon, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power3.out' }, t0 + 0.3);
      const stack = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.56}px;transform:translateY(${-70 * U}px);text-align:center;`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${70 * U}px;line-height:1.1;color:${ink};`, stack, esc(d.name || ''));
      fit(name, W - 140 * U, 70 * U, 36 * U);
      ctx.tl.fromTo(name, { opacity: 0, y: 20 * U }, { opacity: 1, y: 0, duration: 0.6 }, t0 + 0.7);
      if (d.cta) {
        const cta = el('div', `margin-top:${18 * U}px;font-family:${look.ui};font-weight:700;font-size:${28 * U}px;letter-spacing:.14em;text-transform:uppercase;color:${rgba(ink, 0.7)};opacity:0;`, stack, esc(d.cta));
        ctx.tl.to(cta, { opacity: 1, duration: 0.5 }, t0 + 1.1);
      }
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.35 }, { t: t0 + 0.7, k: 'chime', v: 0.4 });
      void sky;
      return t0 + this.dur;
    },
  };

  // Horizontal CRT scanlines wipe down the frame, revealing the brand name underneath line by line --
  // a software/tech-demo mood distinct from the particle/confetti/draw endings already in the pool.
  P['end-scanlines'] = {
    family: 'ending', label: 'Scanline reveal', tags: { energy: 'medium' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const content = el('div', `position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 ${70 * U}px;`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${72 * U}px;color:${ink};`, content, esc(d.name || ''));
      fit(name, W - 140 * U, 72 * U, 36 * U);
      if (d.cta) el('div', `margin-top:${20 * U}px;font-family:${look.ui};font-weight:700;font-size:${28 * U}px;letter-spacing:.16em;text-transform:uppercase;color:${look.A};`, content, esc(d.cta));
      const mask = el('div', `position:absolute;inset:0;`, L);
      const rows = 14;
      for (let i = 0; i < rows; i++) {
        const strip = el('div', `position:absolute;left:0;right:0;top:${(i * 100) / rows}%;height:${100 / rows + 0.5}%;background:${look.dark ? '#0A0A0D' : '#F4F3F6'};`, mask);
        ctx.tl.to(strip, { scaleX: 0, transformOrigin: (i % 2 ? '100% 50%' : '0% 50%'), duration: 0.5, ease: 'power3.inOut' }, t0 + 0.2 + (i % 7) * 0.05);
      }
      ctx.sfx.push({ t: t0 + 0.2, k: 'whoosh', v: 0.5 }, { t: t0 + 0.8, k: 'chime', v: 0.4 });
      void H;
      return t0 + this.dur;
    },
  };

  // A ribbon sweeps in and wraps around the brand card like a gift seal, then settles with a bow knot --
  // a celebratory/offer mood distinct from the plain card/press/fold endings already in the pool.
  P['end-ribbon-wrap'] = {
    family: 'ending', label: 'Ribbon wrap', tags: { energy: 'high' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const w = W * 0.66, h = H * 0.34, cx = W / 2, cy = H * 0.46;
      const card = el('div', `position:absolute;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;border-radius:${26 * U}px;background:${cardBg(ctx, L, ink)};box-shadow:0 ${26 * U}px ${56 * U}px rgba(0,0,0,.35);overflow:hidden;`, L);
      ctx.tl.fromTo(card, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, t0 + 0.1);
      const ribbonV = el('div', `position:absolute;left:50%;top:${-h}px;width:${h * 0.26}px;height:${h * 3}px;margin:0 0 0 ${-h * 0.13}px;background:${look.A};`, card);
      const ribbonH = el('div', `position:absolute;left:${-w}px;top:50%;width:${w * 3}px;height:${h * 0.26}px;margin:${-h * 0.13}px 0 0 0;background:${look.A};`, card);
      ctx.tl.fromTo(ribbonV, { y: -h }, { y: h, duration: 0.6, ease: 'power3.out' }, t0 + 0.4);
      ctx.tl.fromTo(ribbonH, { x: -w }, { x: w, duration: 0.6, ease: 'power3.out' }, t0 + 0.4);
      const stack = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${cy + h / 2 + 50 * U}px;text-align:center;`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${48 * U}px;line-height:1.15;color:${ink};opacity:0;`, stack, esc(d.name || ''));
      fit(name, W - 160 * U, 48 * U, 28 * U);
      ctx.tl.to(name, { opacity: 1, duration: 0.5 }, t0 + 1.0);
      if (d.cta) {
        const cta = el('div', `margin-top:${14 * U}px;font-family:${look.ui};font-weight:700;font-size:${26 * U}px;letter-spacing:.14em;text-transform:uppercase;color:${look.A};opacity:0;`, stack, esc(d.cta));
        ctx.tl.to(cta, { opacity: 1, duration: 0.5 }, t0 + 1.3);
      }
      ctx.sfx.push({ t: t0 + 0.1, k: 'pop', v: 0.4 }, { t: t0 + 0.4, k: 'whoosh', v: 0.5 }, { t: t0 + 1.0, k: 'chime', v: 0.45 });
      return t0 + this.dur;
    },
  };
})();
