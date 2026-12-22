/* Animora Motion pieces, batch 4: four more photo looks (grid, wipe reveal, framed print, stacked deck)
   and four more text looks (typewriter, highlighter swipe, duotone split, confetti pop). Needs pieces.js + atoms.js. */
(function () {
  'use strict';
  const P = window.PIECES, X = window.PIECE_UTILS;
  const { el, clamp, lerp, ez, esc, rgba, mix, on, drive, chars, fit, inkOn } = X;

  // 37. Photo grid: two photos side by side, for a business with more than one shot to show at once.
  P['photo-grid'] = {
    family: 'photo', label: 'Photo grid', tags: { energy: 'medium' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx;
      const gap = 10 * U, half = (W - 2 * (70 * U) - gap) / 2;
      const mk = (img, x) => { const c = el('div', `position:absolute;left:${x}px;top:${H * 0.18}px;width:${half}px;bottom:${H * 0.3}px;border-radius:${36 * U}px;overflow:hidden;box-shadow:0 ${30 * U}px ${70 * U}px ${-20 * U}px rgba(0,0,0,.5);`, L); el('div', `position:absolute;inset:-8%;background:url("${img}") center/cover;`, c); return c; };
      const a = mk(d.img, 70 * U), b = mk(d.img2 || d.img, 70 * U + half + gap);
      el('div', `position:absolute;inset:0;background:linear-gradient(0deg, rgba(0,0,0,.55), transparent 35%);`, L);
      const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;bottom:${H * 0.1}px;font-family:${look.display};font-weight:${look.dw};font-size:${92 * U}px;line-height:1.02;letter-spacing:-.02em;color:#fff;`, L, esc(d.headline || ''));
      ctx.tl.fromTo(a, { x: -60 * U, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, t0);
      ctx.tl.fromTo(b, { x: 60 * U, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, t0 + 0.12);
      ctx.tl.fromTo(cap, { opacity: 0, y: 30 * U }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, t0 + 0.6);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.5 });
      return t0 + this.dur;
    },
  };

  // 38. Wipe reveal: a bar sweeps across and uncovers the photo underneath, a calmer alternative entrance.
  P['photo-reveal'] = {
    family: 'photo', label: 'Wipe reveal', tags: { energy: 'calm' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx;
      const frame = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:${H * 0.2}px;bottom:${H * 0.28}px;border-radius:${40 * U}px;overflow:hidden;box-shadow:0 ${40 * U}px ${100 * U}px ${-30 * U}px rgba(0,0,0,.55);`, L);
      const img = el('div', `position:absolute;inset:-8%;background:url("${d.img}") center/cover;`, frame);
      const wipe = el('div', `position:absolute;inset:0;background:${look.A};`, frame);
      const cap = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;bottom:-${H * 0.16}px;font-family:${look.display};font-weight:${look.dw};font-size:${92 * U}px;line-height:1.02;letter-spacing:-.02em;color:${inkOn(ctx, L.dataset.kind)};`, L, esc(d.headline || ''));
      ctx.tl.fromTo(wipe, { xPercent: 0 }, { xPercent: 100, duration: 0.9, ease: 'power3.inOut' }, t0 + 0.2);
      ctx.tl.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 2.6, ease: 'power1.out' }, t0 + 0.2);
      void W;
      ctx.tl.fromTo(cap, { y: 60 * U, opacity: 0 }, { y: -H * 0.16, opacity: 1, duration: 0.7, ease: 'expo.out' }, t0 + 1.0);
      ctx.sfx.push({ t: t0 + 0.2, k: 'whoosh', v: 0.6 });
      return t0 + this.dur;
    },
  };

  // 39. Framed print: the photo in a polaroid-style white frame with a handwritten-feel caption, a more
  // personal, local-shop look than the glossy product-card treatments.
  P['photo-frame'] = {
    family: 'photo', label: 'Framed print', tags: { energy: 'calm' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx;
      const fw = W * 0.72, fh = fw * 1.18;
      const card = el('div', `position:absolute;left:50%;top:${H * 0.38}px;width:${fw}px;height:${fh}px;margin:${-fh / 2}px 0 0 ${-fw / 2}px;background:#FDFBF4;padding:${28 * U}px ${28 * U}px ${100 * U}px;border-radius:${8 * U}px;box-shadow:0 ${50 * U}px ${110 * U}px ${-30 * U}px rgba(0,0,0,.6);`, L);
      const photoBox = el('div', `width:100%;height:${fh - 150 * U}px;border-radius:${4 * U}px;overflow:hidden;`, card);
      el('div', `position:absolute;inset:-8%;background:url("${d.img}") center/cover;`, photoBox);
      el('div', `position:absolute;left:0;right:0;bottom:${22 * U}px;text-align:center;font-family:Georgia, serif;font-style:italic;font-size:${44 * U}px;color:#2A2A2A;padding:0 ${20 * U}px;`, card, esc(d.caption || d.headline || ''));
      ctx.tl.fromTo(card, { rotation: -8, scale: 0.85, opacity: 0, y: 40 * U }, { rotation: -3, scale: 1, opacity: 1, y: 0, duration: 0.8, ease: 'back.out(1.6)' }, t0);
      ctx.tl.to(card, { rotation: 3, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, t0 + 0.8);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.4 });
      void W;
      return t0 + this.dur;
    },
  };

  // 40. Stacked deck: two photos fanned like a hand of cards, the front one sliding aside to show the next.
  P['photo-stack'] = {
    family: 'photo', label: 'Stacked deck', tags: { energy: 'medium' }, dur: 4.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx;
      const cw = W * 0.6, ch = cw * 1.25, cy = H * 0.42;
      const mk = (img, rot) => { const c = el('div', `position:absolute;left:50%;top:${cy}px;width:${cw}px;height:${ch}px;margin:${-ch / 2}px 0 0 ${-cw / 2}px;border-radius:${40 * U}px;overflow:hidden;box-shadow:0 ${40 * U}px ${90 * U}px ${-30 * U}px rgba(0,0,0,.55);border:${6 * U}px solid ${ctx.look.dark ? '#1A191F' : '#fff'};`, L); el('div', `position:absolute;inset:-8%;background:url("${img}") center/cover;`, c); c.style.transform = `rotate(${rot}deg)`; return c; };
      const back = mk(d.img2 || d.img, 7); const front = mk(d.img, -4);
      el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${H * 0.78}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${86 * U}px;line-height:1.02;letter-spacing:-.02em;color:${inkOn(ctx, L.dataset.kind)};`, L, esc(d.headline || ''));
      ctx.tl.fromTo([back, front], { y: 80 * U, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'expo.out' }, t0);
      ctx.tl.to(front, { x: cw * 0.55, rotation: -16, duration: 0.7, ease: 'power2.inOut' }, t0 + 1.5);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.4 }, { t: t0 + 1.5, k: 'whoosh', v: 0.5 });
      void W;
      return t0 + this.dur;
    },
  };

  // 41. Typewriter: the headline types itself out letter by letter, a quieter, more deliberate reveal.
  P['text-typewriter'] = {
    family: 'text', label: 'Typewriter', tags: { energy: 'calm' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const lines = String(d.headline || '').split('|').filter(Boolean);
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);font-family:'Courier New', monospace;font-weight:700;font-size:${100 * U}px;line-height:1.14;letter-spacing:-.01em;color:${ink};`, L);
      let at = t0 + 0.2;
      lines.forEach((line) => {
        const row = el('div', 'white-space:pre;', box);
        const letters = line.split('').map((ch) => el('span', 'opacity:0;', row, ch === ' ' ? '&nbsp;' : esc(ch)));
        const cur = el('span', `display:inline-block;width:${6 * U}px;height:${0.9 * (100 * U)}px;background:${fillAccent(ctx, L, ink, look)};vertical-align:text-bottom;`, row);
        letters.forEach((s, i) => { ctx.tl.set(s, { opacity: 1 }, at + i * 0.045); if (i % 3 === 0) ctx.sfx.push({ t: at + i * 0.045, k: 'tick', v: 0.18 }); });
        ctx.tl.to(cur, { opacity: 0, duration: 0.2, repeat: 4, yoyo: true }, at);
        at += letters.length * 0.045 + 0.3;
      });
      void W;
      return t0 + this.dur;
    },
  };
  function fillAccent(ctx, L, ink, look) { return L.dataset.kind === 'brand' ? ink : look.A; }

  // 42. Highlighter: the headline's key phrase gets a marker-stroke swipe underneath it, like notes
  // underlined by hand -- an alternative emphasis style to the stroked-ghost-text cascade.
  P['text-highlight'] = {
    family: 'text', label: 'Highlighter', tags: { energy: 'medium' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const box = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:50%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${108 * U}px;line-height:1.12;letter-spacing:-.03em;color:${ink};`, L);
      const words = String(d.headline || '').split(/\s+/);
      const key = String(d.key || words[words.length - 1] || '').trim();
      let placed = false;
      words.forEach((w, i) => {
        const span = el('span', 'position:relative;display:inline-block;margin:0 .14em;', box, esc(w));
        if (!placed && w.replace(/[^\p{L}\p{N}]/gu, '') === key.replace(/[^\p{L}\p{N}]/gu, '') && key) {
          placed = true;
          const mark = el('span', `position:absolute;left:-4%;right:-4%;bottom:6%;height:38%;background:${fillAccent(ctx, L, ink, look)};opacity:.45;border-radius:${8 * U}px;z-index:-1;transform-origin:0 50%;transform:scaleX(0);`, span);
          ctx.tl.fromTo(mark, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.out' }, t0 + 1.0);
        }
      });
      ctx.tl.fromTo(box, { opacity: 0, y: 30 * U }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, t0);
      ctx.sfx.push({ t: t0 + 1.0, k: 'whoosh', v: 0.35 });
      void W;
      return t0 + this.dur;
    },
  };

  // 43. Duotone split: the headline's two halves each take one of the business's own two brand colours.
  P['text-split-color'] = {
    family: 'text', label: 'Duotone split', tags: { energy: 'medium' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const parts = String(d.headline || '').split('|'); const a = parts[0] || '', b = parts[1] || '';
      const onBrand = L.dataset.kind === 'brand';
      const colA = onBrand ? ink : look.A, colB = onBrand ? rgba(ink, 0.55) : look.A2;
      const box = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:50%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};line-height:1.04;letter-spacing:-.03em;`, L);
      const r1 = el('div', `font-size:${130 * U}px;color:${colA};opacity:0;`, box, esc(a));
      const r2 = el('div', `font-size:${130 * U}px;color:${colB};opacity:0;`, box, esc(b));
      ctx.tl.fromTo(r1, { opacity: 0, x: -50 * U }, { opacity: 1, x: 0, duration: 0.6, ease: 'expo.out' }, t0);
      ctx.tl.fromTo(r2, { opacity: 0, x: 50 * U }, { opacity: 1, x: 0, duration: 0.6, ease: 'expo.out' }, t0 + 0.18);
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 44. Confetti pop: a short, punchy word bursts in with celebratory paper-confetti -- for a launch, an
  // offer, or just an energetic beat between calmer scenes.
  P['text-confetti'] = {
    family: 'text', label: 'Confetti pop', tags: { energy: 'high' }, dur: 3.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cols = [look.A, look.A2, ink];
      const r = ctx.rand;
      for (let i = 0; i < 26; i++) {
        const c = el('div', `position:absolute;left:${50 + (r() - 0.5) * 70}%;top:${H * 0.42}px;width:${(10 + r() * 14) * U}px;height:${(6 + r() * 10) * U}px;background:${cols[i % cols.length]};border-radius:${2 * U}px;`, L);
        ctx.tl.fromTo(c, { y: 0, x: 0, opacity: 0, rotation: 0 }, { y: (-260 - r() * 260) * U, x: (r() - 0.5) * 420 * U, opacity: 1, rotation: (r() - 0.5) * 540, duration: 0.5 + r() * 0.3, ease: 'power2.out' }, t0 + 0.05);
        ctx.tl.to(c, { y: (280 + r() * 200) * U, opacity: 0, duration: 0.7 + r() * 0.3, ease: 'power1.in' }, `>-0.1`);
      }
      const word = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(-50%) scale(0);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${160 * U}px;letter-spacing:-.03em;color:${ink};`, L, esc(d.word || ''));
      ctx.tl.fromTo(word, { scale: 0, rotation: -8 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.6)' }, t0 + 0.1);
      if (d.tag) { const tag = el('div', `position:absolute;left:0;right:0;top:${H * 0.62}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${34 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.75)};opacity:0;`, L, esc(d.tag)); ctx.tl.fromTo(tag, { opacity: 0 }, { opacity: 1, duration: 0.4 }, t0 + 0.6); }
      ctx.sfx.push({ t: t0 + 0.1, k: 'pop', v: 0.75 });
      void W;
      return t0 + this.dur;
    },
  };
})();
