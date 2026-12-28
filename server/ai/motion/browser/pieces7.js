/* Animora Motion pieces, batch 7: a big variety push across openers, text, photo and endings, so the engine
   draws from a much wider pool instead of repeating the same handful. Needs pieces.js + atoms.js. */
(function () {
  'use strict';
  const P = window.PIECES, X = window.PIECE_UTILS;
  const { el, sv, esc, rgba, on, mix, inkOn, ez, drive, fit } = X;
  const cardBg = (ctx, L, ink) => L.dataset.kind === 'brand' ? (ink === '#111114' ? 'rgba(255,255,255,.94)' : 'rgba(0,0,0,.4)') : (L.dataset.kind === 'light' ? '#FFFFFF' : rgba('#FFFFFF', 0.08));
  const fillColor = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? ink : look.A;
  const onFill = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? (ink === '#111114' ? '#F6F5F8' : '#111114') : on(look.A);

  // ============================================================= OPENERS (8) -- all "plain" headline+sub shape
  P['open-flare'] = {
    family: 'opener', label: 'Light flare', tags: { energy: 'high' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const flare = el('div', `position:absolute;left:50%;top:40%;width:${900 * U}px;height:${900 * U}px;margin:${-450 * U}px 0 0 ${-450 * U}px;border-radius:50%;background:radial-gradient(circle, ${rgba(look.A, 0.55)} 0%, transparent 60%);mix-blend-mode:screen;`, L);
      ctx.tl.fromTo(flare, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'power2.out' }, t0);
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:40%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${98 * U}px;line-height:1.08;color:${ink};`, L, esc(d.headline));
      ctx.tl.fromTo(box, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.8)' }, t0 + 0.2);
      const sub = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(${86 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${34 * U}px;letter-spacing:.3em;text-transform:uppercase;color:${rgba(look.A, 0.95)};`, L, esc(d.sub || ''));
      ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.6 });
      void W; void H;
      return t0 + this.dur;
    },
  };
  P['open-mesh'] = {
    family: 'opener', label: 'Gradient mesh', tags: { energy: 'calm' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const blobs = [[0.2, 0.25, look.A], [0.85, 0.3, look.A2 || look.A], [0.5, 0.85, look.A]];
      blobs.forEach(([x, y, c], i) => {
        const b = el('div', `position:absolute;left:${x * W}px;top:${y * H}px;width:${560 * U}px;height:${560 * U}px;margin:${-280 * U}px 0 0 ${-280 * U}px;border-radius:50%;background:${rgba(c, 0.4)};filter:blur(${70 * U}px);`, L);
        ctx.tl.fromTo(b, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'power2.out' }, t0 + i * 0.1);
        // bounded, not infinite, and kept close to this piece's own dur (3.8s) -- see pieces6.js note
        ctx.tl.to(b, { x: (i % 2 ? -1 : 1) * 40 * U, y: -30 * U, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: 1 }, t0 + 0.6);
      });
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${94 * U}px;line-height:1.1;color:${ink};`, L, esc(d.headline));
      ctx.tl.fromTo(box, { opacity: 0, y: 24 * U }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' }, t0 + 0.3);
      const sub = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(${72 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${32 * U}px;letter-spacing:.24em;text-transform:uppercase;color:${rgba(ink, 0.7)};`, L, esc(d.sub || ''));
      ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 0.8);
      return t0 + this.dur;
    },
  };
  P['open-rings'] = {
    family: 'opener', label: 'Rotating rings', tags: { energy: 'medium' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      for (let i = 0; i < 4; i++) {
        const sz = (420 + i * 180) * U;
        const ring = el('div', `position:absolute;left:50%;top:40%;width:${sz}px;height:${sz}px;margin:${-sz / 2}px 0 0 ${-sz / 2}px;border-radius:50%;border:${2 * U}px dashed ${rgba(look.A, 0.4 - i * 0.07)};`, L);
        ctx.tl.fromTo(ring, { rotation: i % 2 ? 40 : -40, opacity: 0 }, { rotation: i % 2 ? -360 : 360, opacity: 1, duration: 8, ease: 'none' }, t0);
        ctx.tl.fromTo(ring, { scale: 0.6 }, { scale: 1, duration: 0.8, ease: 'power2.out' }, t0 + i * 0.08);
      }
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:40%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${92 * U}px;line-height:1.1;color:${ink};`, L, esc(d.headline));
      ctx.tl.fromTo(box, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out' }, t0 + 0.25);
      const sub = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(${78 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${32 * U}px;letter-spacing:.3em;text-transform:uppercase;color:${rgba(ink, 0.65)};`, L, esc(d.sub || ''));
      ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      void W; void H;
      return t0 + this.dur;
    },
  };
  P['open-mono'] = {
    family: 'opener', label: 'Monogram slide', tags: { energy: 'medium' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const letter = String(d.headline || d.sub || '?').trim()[0] || '?';
      const mono = el('div', `position:absolute;left:50%;top:32%;transform:translate(-50%,-50%);font-family:${look.display};font-weight:${look.dw};font-size:${340 * U}px;line-height:1;color:${rgba(look.A, 0.22)};`, L, esc(letter.toUpperCase()));
      ctx.tl.fromTo(mono, { x: -W * 0.6, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, t0);
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:62%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${88 * U}px;line-height:1.1;color:${ink};`, L, esc(d.headline));
      ctx.tl.fromTo(box, { opacity: 0, y: 20 * U }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, t0 + 0.4);
      const sub = el('div', `position:absolute;left:0;right:0;top:62%;transform:translateY(${68 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${32 * U}px;letter-spacing:.28em;text-transform:uppercase;color:${rgba(ink, 0.65)};`, L, esc(d.sub || ''));
      ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 0.8);
      void H;
      return t0 + this.dur;
    },
  };
  P['open-blocks'] = {
    family: 'opener', label: 'Block reveal', tags: { energy: 'high' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const words = String(d.headline || '').split('|').join(' ').split(/\s+/).slice(0, 3);
      const wrap = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(-50%);text-align:center;`, L);
      words.forEach((w, i) => {
        const row = el('div', 'position:relative;overflow:hidden;', wrap);
        const block = el('div', `height:${110 * U}px;background:${look.A};`, row);
        const word = el('div', `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:${look.display};font-weight:${look.dw};font-size:${86 * U}px;color:${ink};`, row, esc(w));
        ctx.tl.set(word, { opacity: 0 });
        ctx.tl.fromTo(block, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.4, ease: 'power2.inOut' }, t0 + i * 0.15)
          .to(block, { transformOrigin: '100% 50%', scaleX: 0, duration: 0.4, ease: 'power2.inOut' }, t0 + i * 0.15 + 0.4)
          .set(word, { opacity: 1 }, t0 + i * 0.15 + 0.4);
      });
      const sub = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(${64 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${32 * U}px;letter-spacing:.28em;text-transform:uppercase;color:${rgba(ink, 0.65)};opacity:0;`, L, esc(d.sub || ''));
      ctx.tl.to(sub, { opacity: 1, duration: 0.5 }, t0 + words.length * 0.15 + 0.5);
      ctx.sfx.push({ t: t0, k: 'tick', v: 0.4 });
      void W; void H;
      return t0 + this.dur;
    },
  };
  P['open-stripes'] = {
    family: 'opener', label: 'Stripe wipe', tags: { energy: 'high' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const N = 6;
      for (let i = 0; i < N; i++) {
        const stripe = el('div', `position:absolute;left:${-W * 0.2}px;top:${(i * H) / N}px;width:${W * 1.4}px;height:${H / N + 2}px;background:${i % 2 ? rgba(look.A, 0.9) : rgba(ink, 0.08)};transform:translateX(-100%) skewX(-12deg);`, L);
        ctx.tl.to(stripe, { x: W * 0.25, duration: 0.6, ease: 'power3.out' }, t0 + i * 0.05);
      }
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:40%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${92 * U}px;line-height:1.1;color:${ink};opacity:0;`, L, esc(d.headline));
      ctx.tl.to(box, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      ctx.tl.fromTo(box, { y: 20 * U }, { y: 0, duration: 0.5, ease: 'power2.out' }, t0 + 0.6);
      const sub = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(${78 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${32 * U}px;letter-spacing:.3em;text-transform:uppercase;color:${rgba(ink, 0.65)};opacity:0;`, L, esc(d.sub || ''));
      ctx.tl.to(sub, { opacity: 1, duration: 0.5 }, t0 + 0.9);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.5 });
      void W; void H;
      return t0 + this.dur;
    },
  };
  P['open-orbit'] = {
    family: 'opener', label: 'Orbit dot', tags: { energy: 'medium' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:40%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${92 * U}px;line-height:1.1;color:${ink};`, L, esc(d.headline));
      ctx.tl.fromTo(box, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out' }, t0 + 0.2);
      const ringR = (fit(box, W - 140 * U, 160 * U, 40 * U), box.offsetWidth / 2 + 70 * U);
      const dot = el('div', `position:absolute;left:50%;top:40%;width:${22 * U}px;height:${22 * U}px;margin:${-11 * U}px 0 0 ${-11 * U}px;border-radius:50%;background:${look.A};box-shadow:0 0 ${20 * U}px ${look.A};`, L);
      const ang = { v: 0 };
      // bounded, not infinite, and kept close to this piece's own dur (3.8s) -- see pieces6.js note
      ctx.tl.to(ang, { v: 360, duration: 6, ease: 'none', repeat: 0, onUpdate() { const rad = ang.v * Math.PI / 180; dot.style.transform = `translate(${Math.cos(rad) * ringR}px, ${Math.sin(rad) * ringR * 0.4}px)`; } }, t0);
      const sub = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(${78 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${32 * U}px;letter-spacing:.3em;text-transform:uppercase;color:${rgba(ink, 0.65)};`, L, esc(d.sub || ''));
      ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      void H;
      return t0 + this.dur;
    },
  };
  P['open-warp'] = {
    family: 'opener', label: 'Perspective warp', tags: { energy: 'high' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const stage = el('div', 'position:absolute;inset:0;perspective:900px;display:flex;align-items:center;justify-content:center;', L);
      const box = el('div', `text-align:center;padding:0 ${70 * U}px;font-family:${look.display};font-weight:${look.dw};font-size:${94 * U}px;line-height:1.1;color:${ink};`, stage, esc(d.headline));
      ctx.tl.fromTo(box, { rotationX: 70, y: 60 * U, opacity: 0 }, { rotationX: 0, y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, t0);
      const sub = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(${86 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${32 * U}px;letter-spacing:.3em;text-transform:uppercase;color:${rgba(look.A, 0.95)};opacity:0;`, L, esc(d.sub || ''));
      ctx.tl.to(sub, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.5 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // ============================================================= TEXT (8)
  P['text-wave'] = {
    family: 'text', label: 'Wave letters', tags: { energy: 'medium' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};line-height:1.1;color:${ink};`, L);
      const text = String(d.headline || '').replace(/\|/g, ' ');
      const size = fit(box, W - 140 * U, 200 * U, 48 * U); box.style.fontSize = size + 'px';
      [...text].forEach((ch, i) => {
        const s = el('span', 'display:inline-block;', box, ch === ' ' ? '&nbsp;' : esc(ch));
        ctx.tl.fromTo(s, { y: 40 * U, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, t0 + i * 0.025);
      });
      const sub = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(${size * 0.62 + 30 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;color:${rgba(ink, 0.65)};opacity:0;`, L, esc(d.sub || ''));
      ctx.tl.to(sub, { opacity: 1, duration: 0.5 }, t0 + 0.9);
      void H;
      return t0 + this.dur;
    },
  };
  P['text-glitch'] = {
    family: 'text', label: 'Glitch settle', tags: { energy: 'high' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const wrap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);text-align:center;`, L);
      const base = `font-family:${look.display};font-weight:${look.dw};line-height:1.1;position:absolute;inset:0;`;
      const main = el('div', base + `color:${ink};`, wrap, esc(String(d.headline || '').replace(/\|/g, ' ')));
      const r = el('div', base + `color:${rgba('#FF3355', 0.7)};mix-blend-mode:screen;`, wrap, esc(String(d.headline || '').replace(/\|/g, ' ')));
      const c = el('div', base + `color:${rgba('#33D7FF', 0.7)};mix-blend-mode:screen;`, wrap, esc(String(d.headline || '').replace(/\|/g, ' ')));
      const size = fit(main, W - 140 * U, 200 * U, 50 * U); [main, r, c].forEach((e) => e.style.fontSize = size + 'px'); wrap.style.height = main.offsetHeight + 'px';
      let n = 0; const jitter = setInterval(() => { n++; r.style.transform = `translate(${(Math.random() - 0.5) * 14 * U}px,0)`; c.style.transform = `translate(${(Math.random() - 0.5) * 14 * U}px,0)`; if (n > 6) { clearInterval(jitter); r.style.transform = 'none'; c.style.transform = 'none'; } }, 60);
      ctx.tl.fromTo(wrap, { opacity: 0 }, { opacity: 1, duration: 0.1 }, t0);
      ctx.sfx.push({ t: t0, k: 'tick', v: 0.4 });
      void H;
      return t0 + this.dur;
    },
  };
  P['text-mask'] = {
    family: 'text', label: 'Mask wipe', tags: { energy: 'calm' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};line-height:1.1;color:${ink};overflow:hidden;`, L, esc(String(d.headline || '').replace(/\|/g, ' ')));
      fit(box, W - 140 * U, 200 * U, 48 * U);
      const bar = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;height:${box.offsetHeight + 20 * U}px;transform:translateY(-50%);background:${look.A};`, L);
      ctx.tl.set(box, { clipPath: 'inset(0 100% 0 0)' });
      ctx.tl.to(bar, { xPercent: 0, duration: 0.6, ease: 'power3.in' }, t0).to(bar, { x: '+=' + (W + 140 * U), duration: 0.6, ease: 'power3.out' }, t0 + 0.6);
      ctx.tl.to(box, { clipPath: 'inset(0 0% 0 0)', duration: 0.01 }, t0 + 0.6);
      const sub = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(${box.offsetHeight / 2 + 30 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;color:${rgba(ink, 0.65)};opacity:0;`, L, esc(d.sub || ''));
      ctx.tl.to(sub, { opacity: 1, duration: 0.5 }, t0 + 1.0);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.5 });
      void H;
      return t0 + this.dur;
    },
  };
  P['text-bounce'] = {
    family: 'text', label: 'Word bounce', tags: { energy: 'high' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const words = String(d.headline || '').replace(/\|/g, ' ').split(/\s+/);
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${86 * U}px;line-height:1.15;color:${ink};`, L);
      words.forEach((w, i) => {
        const s = el('span', 'display:inline-block;margin:0 .12em;', box, esc(w));
        ctx.tl.fromTo(s, { y: -140 * U, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'bounce.out' }, t0 + i * 0.18);
      });
      const sub = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(${96 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;color:${rgba(ink, 0.65)};opacity:0;`, L, esc(d.sub || ''));
      ctx.tl.to(sub, { opacity: 1, duration: 0.5 }, t0 + words.length * 0.18 + 0.4);
      void W; void H;
      return t0 + this.dur;
    },
  };
  P['text-ribbon'] = {
    family: 'text', label: 'Ribbon banner', tags: { energy: 'medium' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const band = el('div', `position:absolute;left:0;right:0;top:44%;height:${150 * U}px;transform:translateY(-50%) skewY(-3deg);background:${look.A};display:flex;align-items:center;justify-content:center;overflow:hidden;`, L);
      const word = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${84 * U}px;letter-spacing:-.01em;color:${on(look.A)};transform:skewY(3deg);`, band, esc(d.word || ''));
      ctx.tl.fromTo(band, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power3.out' }, t0);
      ctx.tl.fromTo(word, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t0 + 0.4);
      const tag = el('div', `position:absolute;left:0;right:0;top:44%;transform:translateY(${110 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.65)};opacity:0;`, L, esc(d.tag || ''));
      ctx.tl.to(tag, { opacity: 1, duration: 0.5 }, t0 + 0.9);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.5 });
      void W; void H;
      return t0 + this.dur;
    },
  };
  P['text-scramble'] = {
    family: 'text', label: 'Decoder scramble', tags: { energy: 'high' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};line-height:1.1;color:${ink};`, L);
      const target = String(d.headline || '').replace(/\|/g, ' ');
      fit(box, W - 140 * U, 200 * U, 48 * U);
      const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', chars = [...target];
      let tick = 0; const steps = 10;
      const iv = setInterval(() => {
        tick++;
        box.textContent = chars.map((c, i) => (c === ' ' ? ' ' : i < (tick / steps) * chars.length ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
        if (tick >= steps) { clearInterval(iv); box.textContent = target; }
      }, 45);
      const key = String(d.key || '').trim();
      void key;
      ctx.tl.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t0);
      ctx.sfx.push({ t: t0, k: 'tick', v: 0.35 });
      void H;
      return t0 + this.dur;
    },
  };
  P['text-flip'] = {
    family: 'text', label: '3D flip words', tags: { energy: 'medium' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const stage = el('div', 'position:absolute;inset:0;perspective:1000px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;', L);
      const words = String(d.headline || '').replace(/\|/g, ' ').split(/\s+/);
      words.forEach((w, i) => {
        const s = el('div', `margin:0 .18em;font-family:${look.display};font-weight:${look.dw};font-size:${84 * U}px;color:${ink};transform-origin:50% 100%;`, stage, esc(w));
        ctx.tl.fromTo(s, { rotationX: -100, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, t0 + i * 0.15);
      });
      const sub = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(${86 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;color:${rgba(ink, 0.65)};opacity:0;`, L, esc(d.sub || ''));
      ctx.tl.to(sub, { opacity: 1, duration: 0.5 }, t0 + words.length * 0.15 + 0.4);
      void W; void H;
      return t0 + this.dur;
    },
  };
  P['text-underline'] = {
    family: 'text', label: 'Underline swoosh', tags: { energy: 'calm' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};line-height:1.15;color:${ink};`, L);
      const key = String(d.key || '').trim();
      const text = String(d.headline || '').replace(/\|/g, ' ');
      const words = text.split(/\s+/);
      let keyEl = null;
      words.forEach((w, i) => {
        const s = el('span', 'position:relative;display:inline-block;margin:0 .14em;', box, esc(w));
        if (!keyEl && key && w.replace(/[^\p{L}\p{N}]/gu, '') === key.replace(/[^\p{L}\p{N}]/gu, '')) keyEl = s;
      });
      fit(box, W - 140 * U, 200 * U, 48 * U);
      ctx.tl.fromTo(box, { opacity: 0, y: 20 * U }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, t0);
      const target = keyEl || box.lastChild;
      if (target) {
        const sw = sv('svg', { width: '140%', height: '30%', viewBox: '0 0 200 40', style: 'position:absolute;left:-20%;bottom:-18%;overflow:visible;' }, target);
        const path = sw.ownerDocument ? null : null;
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', 'M4 20 Q100 2 196 20'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', look.A); p.setAttribute('stroke-width', '8'); p.setAttribute('stroke-linecap', 'round'); sw.appendChild(p);
        const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
        ctx.tl.to(p.style, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' }, t0 + 0.6);
        void path;
      }
      const sub = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(${86 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${30 * U}px;color:${rgba(ink, 0.65)};opacity:0;`, L, esc(d.sub || ''));
      ctx.tl.to(sub, { opacity: 1, duration: 0.5 }, t0 + 1.0);
      void H;
      return t0 + this.dur;
    },
  };

  // ============================================================= PHOTO (8) -- all consume the generic
  // { img, kicker, headline } shape (same as composePieces' fallback case), so no server-side wiring needed
  // beyond adding each name to the photo pool.
  P['photo-tilt'] = {
    family: 'photo', label: 'Tilt settle', tags: { energy: 'medium' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const img = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:${H * 0.1}px;height:${H * 0.58}px;border-radius:${36 * U}px;overflow:hidden;background:#111 center/cover no-repeat url('${d.img || ''}');box-shadow:0 ${40 * U}px ${80 * U}px ${-20 * U}px rgba(0,0,0,.5);`, L);
      ctx.tl.fromTo(img, { rotation: -8, y: 60 * U, opacity: 0, scale: 1.06 }, { rotation: 0, y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' }, t0);
      if (d.kicker) { const k = el('div', `position:absolute;left:${80 * U}px;top:${H * 0.1 + 26 * U}px;background:${look.A};color:${on(look.A)};padding:${12 * U}px ${22 * U}px;border-radius:${12 * U}px;font-family:${look.ui};font-weight:700;font-size:${24 * U}px;text-transform:uppercase;letter-spacing:.1em;`, L, esc(d.kicker)); ctx.tl.fromTo(k, { opacity: 0, y: -10 * U }, { opacity: 1, y: 0, duration: 0.4 }, t0 + 0.5); }
      const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.74}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${56 * U}px;line-height:1.12;color:${ink};opacity:0;`, L, esc(d.headline || ''));
      ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      return t0 + this.dur;
    },
  };
  P['photo-parallax'] = {
    family: 'photo', label: 'Parallax drift', tags: { energy: 'calm' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const wrap = el('div', `position:absolute;inset:0;overflow:hidden;`, L);
      const img = el('div', `position:absolute;left:${-30 * U}px;right:${-30 * U}px;top:0;bottom:0;background:#111 center/cover no-repeat url('${d.img || ''}');`, wrap);
      ctx.tl.fromTo(img, { opacity: 0 }, { opacity: 0.85, duration: 0.6 }, t0);
      ctx.tl.fromTo(img, { x: -30 * U }, { x: 30 * U, duration: this.dur - 0.2, ease: 'sine.inOut' }, t0);
      const shade = el('div', `position:absolute;inset:0;background:linear-gradient(180deg, rgba(0,0,0,.1), rgba(0,0,0,.7) 85%);`, L);
      void shade;
      const card = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;bottom:${H * 0.1}px;`, L);
      if (d.kicker) el('div', `font-family:${look.ui};font-weight:700;font-size:${26 * U}px;text-transform:uppercase;letter-spacing:.2em;color:${look.A};margin-bottom:${10 * U}px;`, card, esc(d.kicker));
      const head = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${62 * U}px;line-height:1.1;color:#fff;`, card, esc(d.headline || ''));
      ctx.tl.fromTo(card, { y: 40 * U, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }, t0 + 0.3);
      void head; void ink;
      return t0 + this.dur;
    },
  };
  P['photo-mosaic'] = {
    family: 'photo', label: 'Mosaic reveal', tags: { energy: 'high' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const area = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:${H * 0.1}px;height:${H * 0.56}px;border-radius:${28 * U}px;overflow:hidden;`, L);
      const cols = 5, rows = 4;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const tile = el('div', `position:absolute;left:${(c / cols) * 100}%;top:${(r / rows) * 100}%;width:${100 / cols}%;height:${100 / rows}%;background:#111 center/cover no-repeat url('${d.img || ''}');background-position:${(c / (cols - 1)) * 100}% ${(r / (rows - 1)) * 100}%;background-size:${cols * 100}% ${rows * 100}%;`, area);
        ctx.tl.fromTo(tile, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'power2.out' }, t0 + (r + c) * 0.03);
      }
      if (d.kicker) { const k = el('div', `position:absolute;left:${80 * U}px;top:${H * 0.1 + 20 * U}px;background:${fillColor(ctx, L, ink, look)};color:${onFill(ctx, L, ink, look)};padding:${12 * U}px ${22 * U}px;border-radius:${12 * U}px;font-family:${look.ui};font-weight:700;font-size:${24 * U}px;text-transform:uppercase;opacity:0;`, L, esc(d.kicker)); ctx.tl.to(k, { opacity: 1, duration: 0.4 }, t0 + 0.8); }
      const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.72}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${54 * U}px;line-height:1.12;color:${ink};opacity:0;`, L, esc(d.headline || ''));
      ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.9);
      return t0 + this.dur;
    },
  };
  P['photo-circle'] = {
    family: 'photo', label: 'Circle badge', tags: { energy: 'medium' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const ring = el('div', `position:absolute;left:50%;top:${H * 0.36}px;width:${520 * U}px;height:${520 * U}px;margin:${-260 * U}px 0 0 ${-260 * U}px;border-radius:50%;border:${8 * U}px solid ${look.A};`, L);
      const img = el('div', `position:absolute;left:50%;top:${H * 0.36}px;width:${460 * U}px;height:${460 * U}px;margin:${-230 * U}px 0 0 ${-230 * U}px;border-radius:50%;background:#111 center/cover no-repeat url('${d.img || ''}');`, L);
      ctx.tl.fromTo([ring, img], { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.05 }, t0);
      if (d.kicker) { const k = el('div', `position:absolute;left:0;right:0;top:${H * 0.63}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${26 * U}px;text-transform:uppercase;letter-spacing:.2em;color:${rgba(look.A, 0.95)};opacity:0;`, L, esc(d.kicker)); ctx.tl.to(k, { opacity: 1, duration: 0.4 }, t0 + 0.6); }
      const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.68}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${58 * U}px;line-height:1.12;color:${ink};opacity:0;`, L, esc(d.headline || ''));
      ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      return t0 + this.dur;
    },
  };
  P['photo-duotone'] = {
    family: 'photo', label: 'Duotone wash', tags: { energy: 'medium' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const img = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:${H * 0.1}px;height:${H * 0.56}px;border-radius:${30 * U}px;overflow:hidden;background:#111 center/cover no-repeat url('${d.img || ''}');filter:grayscale(1) contrast(1.1);`, L);
      const wash = el('div', `position:absolute;inset:0;background:linear-gradient(135deg, ${rgba(look.A, 0.75)}, ${rgba(look.A2 || look.A, 0.75)});mix-blend-mode:color;`, img);
      void wash;
      ctx.tl.fromTo(img, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out' }, t0);
      const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.72}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${58 * U}px;line-height:1.12;color:${ink};opacity:0;`, L, esc(d.headline || ''));
      ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      if (d.kicker) { const k = el('div', `position:absolute;left:0;right:0;top:${H * 0.68}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${26 * U}px;text-transform:uppercase;letter-spacing:.2em;color:${rgba(ink, 0.65)};opacity:0;`, L, esc(d.kicker)); ctx.tl.to(k, { opacity: 1, duration: 0.4 }, t0 + 0.5); }
      return t0 + this.dur;
    },
  };
  P['photo-swipe'] = {
    family: 'photo', label: 'Motion swipe', tags: { energy: 'high' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const img = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:${H * 0.1}px;height:${H * 0.56}px;border-radius:${30 * U}px;overflow:hidden;background:#111 center/cover no-repeat url('${d.img || ''}');filter:blur(${20 * U}px);`, L);
      ctx.tl.fromTo(img, { x: -W }, { x: 0, duration: 0.5, ease: 'power3.out' }, t0);
      ctx.tl.to(img, { filter: 'blur(0px)', duration: 0.3 }, t0 + 0.45);
      const streak = el('div', `position:absolute;left:0;top:${H * 0.1}px;height:${H * 0.56}px;width:${160 * U}px;background:linear-gradient(90deg, transparent, rgba(255,255,255,.5), transparent);`, L);
      ctx.tl.fromTo(streak, { x: -200 * U }, { x: W + 200 * U, duration: 0.5, ease: 'power2.inOut' }, t0);
      const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.72}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${58 * U}px;line-height:1.12;color:${ink};opacity:0;`, L, esc(d.headline || ''));
      ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.6 });
      return t0 + this.dur;
    },
  };
  P['photo-polaroid'] = {
    family: 'photo', label: 'Polaroid card', tags: { energy: 'calm' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const card = el('div', `position:absolute;left:50%;top:${H * 0.08}px;width:${W * 0.72}px;height:${H * 0.62}px;margin-left:${-W * 0.36}px;background:#fff;border-radius:${10 * U}px;box-shadow:0 ${36 * U}px ${70 * U}px ${-20 * U}px rgba(0,0,0,.5);padding:${20 * U}px ${20 * U}px ${70 * U}px;`, L);
      el('div', `width:100%;height:100%;border-radius:${4 * U}px;background:#111 center/cover no-repeat url('${d.img || ''}');`, card);
      ctx.tl.fromTo(card, { rotation: 6, y: 60 * U, opacity: 0 }, { rotation: -2, y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, t0);
      const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.76}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${54 * U}px;line-height:1.12;color:${ink};opacity:0;`, L, esc(d.headline || ''));
      ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      if (d.kicker) { const k = el('div', `position:absolute;left:0;right:0;top:${H * 0.71}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${24 * U}px;text-transform:uppercase;letter-spacing:.2em;color:${rgba(look.A, 0.95)};opacity:0;`, L, esc(d.kicker)); ctx.tl.to(k, { opacity: 1, duration: 0.4 }, t0 + 0.5); }
      return t0 + this.dur;
    },
  };
  P['photo-glow'] = {
    family: 'photo', label: 'Soft glow', tags: { energy: 'calm' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const glow = el('div', `position:absolute;left:50%;top:${H * 0.36}px;width:${700 * U}px;height:${700 * U}px;margin:${-350 * U}px 0 0 ${-350 * U}px;border-radius:50%;background:${rgba(look.A, 0.5)};filter:blur(${60 * U}px);`, L);
      // bounded, not infinite, and kept close to this piece's own dur (3.8s) -- see pieces6.js note
      ctx.tl.to(glow, { scale: 1.15, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: 1 }, t0);
      const img = el('div', `position:absolute;left:${90 * U}px;right:${90 * U}px;top:${H * 0.12}px;height:${H * 0.5}px;border-radius:${26 * U}px;overflow:hidden;background:#111 center/cover no-repeat url('${d.img || ''}');`, L);
      ctx.tl.fromTo(img, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out' }, t0 + 0.1);
      const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.68}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${58 * U}px;line-height:1.12;color:${ink};opacity:0;`, L, esc(d.headline || ''));
      ctx.tl.to(cap, { opacity: 1, duration: 0.5 }, t0 + 0.7);
      if (d.kicker) { const k = el('div', `position:absolute;left:0;right:0;top:${H * 0.63}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${26 * U}px;text-transform:uppercase;letter-spacing:.2em;color:${rgba(look.A, 0.95)};opacity:0;`, L, esc(d.kicker)); ctx.tl.to(k, { opacity: 1, duration: 0.4 }, t0 + 0.6); }
      return t0 + this.dur;
    },
  };

  // A business selling more than one version of the same thing -- a perfume seller's different scents, a
  // shop's different colourways -- gave more than two photos for a reason: it wants them all shown, not
  // just the first two the rest of the engine ever touches. A row of 3-6 small cards, each photo labelled
  // with its own name when the owner gave one for every photo (never a guessed or generic name otherwise).
  P['photo-variants'] = {
    family: 'photo', label: 'Style variety', tags: { energy: 'medium' }, dur: 4.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const imgs = (d.photos || []).filter(Boolean).slice(0, 6);
      const labels = Array.isArray(d.labels) && d.labels.length === imgs.length ? d.labels : null;
      // this kicker sits directly on the bare host background (no card under it), so -- same fix as
      // info-area's "NOW SERVING" -- it must use ink, not look.A, which on kind:'brand' IS that background
      // and would be invisible against itself.
      if (d.kicker) { const k = el('div', `position:absolute;left:0;right:0;top:${H * 0.1}px;text-align:center;font-family:${look.ui};font-weight:800;font-size:${28 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.65)};`, L, esc(d.kicker)); ctx.tl.fromTo(k, { opacity: 0, y: -10 * U }, { opacity: 1, y: 0, duration: 0.5 }, t0); }
      const headline = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.17}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${62 * U}px;line-height:1.05;letter-spacing:-.02em;color:${ink};`, L, esc(d.headline || ''));
      fit(headline, W - 140 * U, 62 * U, 34 * U);
      ctx.tl.fromTo(headline, { opacity: 0, y: 24 * U }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, t0 + 0.1);
      // fit as many cards as there are photos (3 to 6) into one row, each a touch narrower as the count grows.
      const n = Math.max(imgs.length, 1), gap = 18 * U, side = 60 * U;
      const cw = (W - 2 * side - gap * (n - 1)) / n, ch = Math.min(cw * 1.3, H * 0.38), top = H * 0.32;
      imgs.forEach((img, i) => {
        const x = side + i * (cw + gap);
        const card = el('div', `position:absolute;left:${x}px;top:${top}px;width:${cw}px;height:${ch}px;border-radius:${22 * U}px;overflow:hidden;box-shadow:0 ${20 * U}px ${44 * U}px ${-16 * U}px rgba(0,0,0,.45);`, L);
        el('div', `position:absolute;inset:-8%;background:url("${img}") center/cover;`, card);
        ctx.tl.fromTo(card, { y: 70 * U, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.8)' }, t0 + 0.35 + i * 0.1);
        if (labels && labels[i]) {
          const tag = el('div', `position:absolute;left:${x}px;width:${cw}px;top:${top + ch + 16 * U}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${24 * U}px;color:${ink};opacity:0;`, L, esc(labels[i]));
          ctx.tl.to(tag, { opacity: 1, duration: 0.4 }, t0 + 0.6 + i * 0.1);
        }
      });
      ctx.sfx.push({ t: t0 + 0.35, k: 'whoosh', v: 0.5 });
      return t0 + this.dur;
    },
  };

  // ============================================================= ENDINGS (8) -- unified {name, cta, phone, place} shape
  P['end-burst'] = {
    family: 'ending', label: 'Particle burst CTA', tags: { energy: 'high' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, dist = (260 + (i % 3) * 60) * U;
        const p = el('div', `position:absolute;left:50%;top:40%;width:${10 * U}px;height:${10 * U}px;margin:${-5 * U}px 0 0 ${-5 * U}px;border-radius:50%;background:${i % 2 ? look.A : rgba(ink, 0.5)};`, L);
        ctx.tl.fromTo(p, { x: 0, y: 0, opacity: 1 }, { x: Math.cos(a) * dist, y: Math.sin(a) * dist, opacity: 0, duration: 1.1, ease: 'power2.out' }, t0 + 0.1);
      }
      const name = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:40%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${78 * U}px;line-height:1.1;color:${ink};`, L, esc(d.name || ''));
      ctx.tl.fromTo(name, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' }, t0 + 0.1);
      const btn = el('div', `position:absolute;left:50%;top:40%;transform:translate(-50%,${118 * U}px);background:${look.A};color:${on(look.A)};padding:${20 * U}px ${44 * U}px;border-radius:999px;font-family:${look.ui};font-weight:700;font-size:${32 * U}px;white-space:nowrap;opacity:0;`, L, esc(d.cta || ''));
      ctx.tl.to(btn, { opacity: 1, duration: 0.4 }, t0 + 0.7);
      ctx.tl.fromTo(btn, { scale: 0.8 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, t0 + 0.7);
      ctx.sfx.push({ t: t0 + 0.1, k: 'chime', v: 0.6 });
      void W; void H;
      return t0 + this.dur;
    },
  };
  P['end-fold'] = {
    family: 'ending', label: 'Paper fold', tags: { energy: 'medium' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const card = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${H * 0.3}px;padding:${50 * U}px ${56 * U}px;border-radius:${30 * U}px;background:${cardBg(ctx, L, ink)};font-family:${look.ui};text-align:center;transform-origin:50% 0%;`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${60 * U}px;color:${L.dataset.kind === 'brand' ? onFill(ctx, L, ink, look) : ink};`, card, esc(d.name || ''));
      const cta = el('div', `margin-top:${20 * U}px;font-weight:700;font-size:${34 * U}px;color:${L.dataset.kind === 'brand' ? onFill(ctx, L, ink, look) : look.A};`, card, esc(d.cta || ''));
      if (d.phone) el('div', `margin-top:${10 * U}px;font-size:${28 * U}px;opacity:.7;color:${L.dataset.kind === 'brand' ? onFill(ctx, L, ink, look) : ink};`, card, esc(d.phone));
      ctx.tl.fromTo(card, { rotationX: -90, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, t0);
      void name; void cta;
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.4 });
      void W;
      return t0 + this.dur;
    },
  };
  P['end-ripple'] = {
    family: 'ending', label: 'Ripple rings CTA', tags: { energy: 'medium' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      for (let i = 0; i < 3; i++) {
        const ring = el('div', `position:absolute;left:50%;top:40%;width:${260 * U}px;height:${260 * U}px;margin:${-130 * U}px 0 0 ${-130 * U}px;border-radius:50%;border:${3 * U}px solid ${rgba(look.A, 0.5)};`, L);
        // bounded, not infinite, and kept close to this piece's own dur (4.0s) -- see pieces6.js note
        ctx.tl.fromTo(ring, { scale: 0.4, opacity: 0.8 }, { scale: 2.4, opacity: 0, duration: 1.6, ease: 'power2.out', repeat: 1, repeatDelay: 0.3 }, t0 + i * 0.5);
      }
      const name = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:40%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${76 * U}px;line-height:1.1;color:${ink};`, L, esc(d.name || ''));
      ctx.tl.fromTo(name, { opacity: 0, y: 20 * U }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, t0 + 0.2);
      const btn = el('div', `position:absolute;left:50%;top:40%;transform:translate(-50%,${110 * U}px);background:${look.A};color:${on(look.A)};padding:${20 * U}px ${44 * U}px;border-radius:999px;font-family:${look.ui};font-weight:700;font-size:${32 * U}px;white-space:nowrap;opacity:0;`, L, esc(d.cta || ''));
      ctx.tl.to(btn, { opacity: 1, duration: 0.4 }, t0 + 0.6);
      void W; void H;
      return t0 + this.dur;
    },
  };
  P['end-neon'] = {
    family: 'ending', label: 'Neon outline', tags: { energy: 'high' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx;
      const glow = look.A2 && look.A2 !== '#FFFFFF' ? look.A2 : look.A;
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${H * 0.32}px;padding:${44 * U}px ${40 * U}px;border-radius:${26 * U}px;border:${3 * U}px solid ${glow};box-shadow:0 0 ${18 * U}px ${glow}, inset 0 0 ${18 * U}px ${rgba(glow, 0.5)};text-align:center;font-family:${look.ui};`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${60 * U}px;color:${glow};text-shadow:0 0 ${12 * U}px ${glow};`, box, esc(d.name || ''));
      const cta = el('div', `margin-top:${18 * U}px;font-weight:600;font-size:${32 * U}px;color:#fff;`, box, esc(d.cta || ''));
      if (d.phone) el('div', `margin-top:${8 * U}px;font-size:${28 * U}px;color:rgba(255,255,255,.7);`, box, esc(d.phone));
      ctx.tl.fromTo(box, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.6)' }, t0);
      ctx.tl.fromTo(box, { boxShadow: `0 0 0px ${glow}, inset 0 0 0px ${rgba(glow, 0.5)}` }, { boxShadow: `0 0 ${18 * U}px ${glow}, inset 0 0 ${18 * U}px ${rgba(glow, 0.5)}`, duration: 0.5 }, t0 + 0.4);
      ctx.sfx.push({ t: t0, k: 'chime', v: 0.5 });
      void name; void cta; void W;
      return t0 + this.dur;
    },
  };
  P['end-wave'] = {
    family: 'ending', label: 'Rising wave', tags: { energy: 'calm' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const s = sv('svg', { width: W, height: H * 0.4, viewBox: `0 0 ${W} ${H * 0.4}`, style: `position:absolute;left:0;bottom:0;` }, L);
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', `M0 ${H * 0.2} Q ${W * 0.25} ${H * 0.05} ${W * 0.5} ${H * 0.2} T ${W} ${H * 0.2} V ${H * 0.4} H 0 Z`);
      p.setAttribute('fill', look.A); s.appendChild(p);
      ctx.tl.fromTo(s, { y: H * 0.3, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }, t0);
      const name = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.3}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${72 * U}px;line-height:1.1;color:${ink};`, L, esc(d.name || ''));
      ctx.tl.fromTo(name, { opacity: 0, y: 20 * U }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, t0 + 0.2);
      const cta = el('div', `position:absolute;left:0;right:0;bottom:${H * 0.1}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${34 * U}px;color:${on(look.A)};opacity:0;`, L, esc(d.cta || ''));
      ctx.tl.to(cta, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      return t0 + this.dur;
    },
  };
  P['end-grid'] = {
    family: 'ending', label: 'Dot grid form', tags: { energy: 'medium' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cols = 7, rows = 5, cx = W / 2, cy = H * 0.35;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = cx + (c - (cols - 1) / 2) * 46 * U, y = cy + (r - (rows - 1) / 2) * 46 * U;
        const dot = el('div', `position:absolute;left:${x}px;top:${y}px;width:${10 * U}px;height:${10 * U}px;margin:${-5 * U}px 0 0 ${-5 * U}px;border-radius:50%;background:${rgba(look.A, 0.6)};`, L);
        ctx.tl.fromTo(dot, { scale: 0, x: (Math.random() - 0.5) * 300 * U, y: (Math.random() - 0.5) * 300 * U }, { scale: 1, x: 0, y: 0, duration: 0.6, ease: 'power3.out' }, t0 + (r + c) * 0.015);
      }
      const name = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.6}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${68 * U}px;line-height:1.1;color:${ink};opacity:0;`, L, esc(d.name || ''));
      ctx.tl.to(name, { opacity: 1, duration: 0.5 }, t0 + 0.9);
      const cta = el('div', `position:absolute;left:0;right:0;top:${H * 0.6}px;transform:translateY(${86 * U}px);text-align:center;font-family:${look.ui};font-weight:700;font-size:${32 * U}px;color:${rgba(look.A, 0.95)};opacity:0;`, L, esc(d.cta || ''));
      ctx.tl.to(cta, { opacity: 1, duration: 0.5 }, t0 + 1.1);
      return t0 + this.dur;
    },
  };
  P['end-flag'] = {
    family: 'ending', label: 'Flag drop', tags: { energy: 'medium' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx;
      const flag = el('div', `position:absolute;left:50%;top:${H * 0.22}px;width:${W * 0.72}px;margin-left:${-W * 0.36}px;background:${look.A};padding:${44 * U}px ${40 * U}px ${60 * U}px;text-align:center;font-family:${look.ui};clip-path:polygon(0 0,100% 0,100% 100%,50% 85%,0 100%);`, L);
      const name = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${58 * U}px;color:${on(look.A)};`, flag, esc(d.name || ''));
      const cta = el('div', `margin-top:${14 * U}px;font-weight:700;font-size:${30 * U}px;color:${on(look.A)};opacity:.85;`, flag, esc(d.cta || ''));
      // drop in from above the frame to its resting position, settling with a soft bounce
      ctx.tl.fromTo(flag, { y: -H }, { y: 0, duration: 0.8, ease: 'bounce.out' }, t0);
      void name; void cta;
      ctx.sfx.push({ t: t0 + 0.6, k: 'pop', v: 0.5 });
      return t0 + this.dur;
    },
  };
  P['end-orbit'] = {
    family: 'ending', label: 'Orbit badge', tags: { energy: 'medium' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const badge = el('div', `position:absolute;left:50%;top:${H * 0.3}px;width:${180 * U}px;height:${180 * U}px;margin:${-90 * U}px 0 0 ${-90 * U}px;border-radius:50%;background:${look.A};display:grid;place-items:center;font-family:${look.display};font-weight:${look.dw};font-size:${68 * U}px;color:${on(look.A)};`, L, esc((d.name || '?')[0] || '?'));
      ctx.tl.fromTo(badge, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' }, t0);
      const orb = el('div', `position:absolute;left:50%;top:${H * 0.3}px;width:${18 * U}px;height:${18 * U}px;margin:${-9 * U}px 0 0 ${-9 * U}px;border-radius:50%;background:${rgba(ink, 0.8)};`, L);
      const ang = { v: 0 };
      // bounded, not infinite, and kept close to this piece's own dur (4.0s) -- see pieces6.js note
      ctx.tl.to(ang, { v: 360, duration: 4, ease: 'none', repeat: 0, onUpdate() { const rad = ang.v * Math.PI / 180; orb.style.transform = `translate(${Math.cos(rad) * 130 * U}px, ${Math.sin(rad) * 130 * U}px)`; } }, t0 + 0.3);
      const name = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.52}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${64 * U}px;line-height:1.1;color:${ink};opacity:0;`, L, esc(d.name || ''));
      ctx.tl.to(name, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      const cta = el('div', `position:absolute;left:0;right:0;top:${H * 0.52}px;transform:translateY(${82 * U}px);text-align:center;font-family:${look.ui};font-weight:700;font-size:${32 * U}px;color:${rgba(look.A, 0.95)};opacity:0;`, L, esc(d.cta || ''));
      ctx.tl.to(cta, { opacity: 1, duration: 0.5 }, t0 + 0.9);
      return t0 + this.dur;
    },
  };
})();
