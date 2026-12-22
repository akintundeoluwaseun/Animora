/* Animora Motion pieces, batch 5: four more openers (glow, grid, burst, paper-cut) and six more endings
   (ticket stub, business card, wax stamp, neon sign, receipt footer, confetti burst). Needs pieces.js + atoms.js. */
(function () {
  'use strict';
  const P = window.PIECES, X = window.PIECE_UTILS;
  const { el, sv, esc, rgba, mix, on, inkOn } = X;

  // 45. Glow intro: a soft bloom of brand colour breathes behind the business name -- a calmer, more
  // luxury-feeling alternative to the higher-energy openers.
  P['open-glow'] = {
    family: 'opener', label: 'Glow intro', tags: { energy: 'calm', weight: 'luxury' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const glow = el('div', `position:absolute;left:50%;top:44%;width:${W * 0.9}px;height:${W * 0.9}px;margin:${-W * 0.45}px 0 0 ${-W * 0.45}px;border-radius:50%;background:radial-gradient(circle, ${rgba(look.A, 0.55)}, transparent 65%);filter:blur(${30 * U}px);`, L);
      const name = el('div', `position:absolute;left:0;right:0;top:44%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${150 * U}px;line-height:1;letter-spacing:-.03em;color:${ink};`, L, esc(d.headline || ''));
      const sub = el('div', `position:absolute;left:0;right:0;top:calc(44% + 110px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${36 * U}px;letter-spacing:.32em;text-transform:uppercase;color:${rgba(ink, 0.7)};`, L, esc(d.sub || ''));
      ctx.tl.fromTo(glow, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6, ease: 'power2.out' }, t0);
      ctx.tl.to(glow, { scale: 1.08, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, t0 + 1.6);
      ctx.tl.fromTo(name, { opacity: 0, y: 24 * U, filter: 'blur(14px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.0, ease: 'power2.out' }, t0 + 0.4);
      ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.7 }, t0 + 1.3);
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 46. Grid intro: clean architectural grid lines draw in behind the name, a crisp, corporate feel.
  P['open-grid'] = {
    family: 'opener', label: 'Grid intro', tags: { energy: 'medium', weight: 'clean' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const lines = el('div', 'position:absolute;inset:0;overflow:hidden;', L);
      for (let i = 1; i < 5; i++) { const x = (W / 5) * i; const v = el('div', `position:absolute;left:${x}px;top:0;bottom:0;width:${1.5 * U}px;background:${rgba(ink, 0.12)};transform:scaleY(0);transform-origin:50% 0;`, lines); ctx.tl.fromTo(v, { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: 'power2.out' }, t0 + i * 0.05); }
      for (let i = 1; i < 4; i++) { const y = (H / 4) * i; const hz = el('div', `position:absolute;top:${y}px;left:0;right:0;height:${1.5 * U}px;background:${rgba(ink, 0.12)};transform:scaleX(0);`, lines); ctx.tl.fromTo(hz, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.out' }, t0 + i * 0.05 + 0.1); }
      const name = el('div', `position:absolute;left:0;right:0;top:46%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${150 * U}px;line-height:1;letter-spacing:-.03em;color:${ink};`, L, esc(d.headline || ''));
      const tick = el('div', `position:absolute;left:50%;top:calc(46% - 110px);width:${60 * U}px;height:${6 * U}px;margin-left:${-30 * U}px;background:${L.dataset.kind === 'brand' ? ink : look.A};transform:scaleX(0);`, L);
      const sub = el('div', `position:absolute;left:0;right:0;top:calc(46% + 110px);text-align:center;font-family:${look.ui};font-weight:700;font-size:${34 * U}px;letter-spacing:.28em;text-transform:uppercase;color:${rgba(ink, 0.7)};`, L, esc(d.sub || ''));
      ctx.tl.fromTo(tick, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.out' }, t0 + 0.3);
      ctx.tl.fromTo(name, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' }, t0 + 0.4);
      ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.6 }, t0 + 0.9);
      return t0 + this.dur;
    },
  };

  // 47. Burst intro: a radial shutter-flash burst of colour snaps open to reveal the name -- a high-energy
  // alternative to the shape-based intro.
  P['open-burst'] = {
    family: 'opener', label: 'Burst intro', tags: { energy: 'high', weight: 'bold' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const n = 14, wedge = el('div', `position:absolute;left:50%;top:50%;width:${W * 1.6}px;height:${W * 1.6}px;margin:${-W * 0.8}px 0 0 ${-W * 0.8}px;`, L);
      for (let i = 0; i < n; i++) { const a = el('div', `position:absolute;left:50%;top:0;width:${(W * 1.6 * Math.PI) / n}px;height:50%;background:${i % 2 ? rgba(L.dataset.kind === 'brand' ? ink : look.A, 0.9) : rgba(L.dataset.kind === 'brand' ? ink : look.A2, 0.55)};transform-origin:50% 100%;transform:translateX(-50%) rotate(${(360 / n) * i}deg) scaleY(0);`, wedge); ctx.tl.fromTo(a, { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: 'power3.out' }, t0 + i * 0.012); }
      ctx.tl.fromTo(wedge, { rotation: 0, scale: 0.4 }, { rotation: 60, scale: 1, duration: 1.0, ease: 'power3.out' }, t0);
      ctx.tl.to(wedge, { opacity: 0, duration: 0.5 }, t0 + 1.3);
      const name = el('div', `position:absolute;left:0;right:0;top:50%;transform:translateY(-50%) scale(0);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${160 * U}px;line-height:1;letter-spacing:-.03em;color:${ink};`, L, esc(d.headline || ''));
      ctx.tl.fromTo(name, { scale: 0, rotation: -6 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2.2)' }, t0 + 0.9);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.7 }, { t: t0 + 0.9, k: 'pop', v: 0.7 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 48. Paper-cut intro: a torn-paper / stamped-label feel, closer to a local market sign than a glossy
  // tech-startup look -- fits the small-business audience this engine mostly serves.
  P['open-paper'] = {
    family: 'opener', label: 'Paper-cut intro', tags: { energy: 'medium', weight: 'playful' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const paper = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:50%;transform:translateY(-50%) rotate(-2deg);background:${L.dataset.kind === 'brand' ? (ink === '#111114' ? 'rgba(255,255,255,.95)' : 'rgba(0,0,0,.4)') : (L.dataset.kind === 'light' ? '#FFFFFF' : rgba('#FFFFFF', 0.08))};padding:${70 * U}px ${50 * U}px;border-radius:${4 * U}px;box-shadow:0 ${30 * U}px ${80 * U}px ${-20 * U}px rgba(0,0,0,.5);text-align:center;`, L);
      el('div', `font-family:${look.ui};font-weight:800;font-size:${30 * U}px;letter-spacing:.3em;text-transform:uppercase;color:${L.dataset.kind === 'brand' ? ink : look.A};`, paper, esc(d.sub || d.kicker || ''));
      el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${110 * U}px;line-height:1.05;letter-spacing:-.02em;color:${ink};margin-top:${14 * U}px;`, paper, esc(d.headline || ''));
      ctx.tl.fromTo(paper, { y: -H, rotation: -12, opacity: 0 }, { y: 0, rotation: -2, opacity: 1, duration: 0.8, ease: 'bounce.out' }, t0);
      ctx.sfx.push({ t: t0 + 0.6, k: 'pop', v: 0.55 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 49. Ticket stub ending: a tear-perforated ticket with the name, the way to order, and the phone number.
  P['end-ticket'] = {
    family: 'ending', label: 'Ticket stub', tags: { energy: 'medium' }, dur: 4.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const fillBg = L.dataset.kind === 'brand' ? (ink === '#111114' ? '#FFFFFF' : '#15151A') : (L.dataset.kind === 'light' ? '#FFFFFF' : '#15151A');
      const fillInk = L.dataset.kind === 'brand' ? ink : (L.dataset.kind === 'light' ? '#111114' : '#FFFFFF');
      const w = W * 0.78, h = w * 0.5;
      const ticket = el('div', `position:absolute;left:50%;top:50%;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;background:${fillBg};border-radius:${30 * U}px;display:flex;box-shadow:0 ${40 * U}px ${100 * U}px ${-30 * U}px rgba(0,0,0,.5);overflow:hidden;`, L);
      const main = el('div', `flex:1;padding:${40 * U}px;display:flex;flex-direction:column;justify-content:center;font-family:${look.ui};color:${fillInk};`, ticket);
      el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${64 * U}px;line-height:1.05;letter-spacing:-.02em;`, main, esc(d.name || ''));
      el('div', `font-weight:600;font-size:${32 * U}px;opacity:.7;margin-top:${10 * U}px;`, main, esc(d.cta || ''));
      const stub = el('div', `width:${w * 0.26}px;border-left:${3 * U}px dashed ${rgba(fillInk, 0.3)};display:flex;align-items:center;justify-content:center;background:${rgba(look.A, L.dataset.kind === 'brand' ? 0.25 : 0.14)};`, ticket);
      el('div', `writing-mode:vertical-rl;font-family:${look.ui};font-weight:800;font-size:${30 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${fillInk};`, stub, esc(d.phone || 'Call us'));
      ctx.tl.fromTo(ticket, { x: -W, rotation: -4 }, { x: 0, rotation: 0, duration: 0.8, ease: 'power3.out' }, t0);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.6 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 50. Business card ending: a mock business card laid flat with name, category and the way to reach them.
  P['end-card'] = {
    family: 'ending', label: 'Business card', tags: { energy: 'calm' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const fillBg = L.dataset.kind === 'light' ? '#15151A' : '#FFFFFF', fillInk = L.dataset.kind === 'light' ? '#FFFFFF' : '#111114';
      const w = W * 0.82, h = w * 0.56;
      const card = el('div', `position:absolute;left:50%;top:50%;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;background:${fillBg};border-radius:${28 * U}px;padding:${50 * U}px;box-shadow:0 ${40 * U}px ${100 * U}px ${-30 * U}px rgba(0,0,0,.5);font-family:${look.ui};color:${fillInk};`, L);
      el('div', `width:${14 * U}px;height:${80 * U}px;background:${look.A};position:absolute;left:0;top:${50 * U}px;border-radius:0 ${8 * U}px ${8 * U}px 0;`, card);
      el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${68 * U}px;line-height:1.05;letter-spacing:-.02em;`, card, esc(d.name || ''));
      el('div', `font-weight:700;font-size:${30 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${look.A};margin-top:${10 * U}px;`, card, esc(d.category || ''));
      const row = el('div', `position:absolute;left:${50 * U}px;right:${50 * U}px;bottom:${40 * U}px;display:flex;justify-content:space-between;font-weight:600;font-size:${32 * U}px;opacity:.85;border-top:${2 * U}px solid ${rgba(fillInk, 0.15)};padding-top:${24 * U}px;`, card, `<span>${esc(d.phone || '')}</span><span>${esc(d.place || '')}</span>`);
      void row;
      ctx.tl.fromTo(card, { rotationY: -70, opacity: 0 }, { rotationY: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, t0);
      ctx.sfx.push({ t: t0, k: 'whoosh', v: 0.5 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 51. Wax stamp ending: a seal presses down to "sign off" the ad, a warm, crafted sign-off.
  P['end-stamp'] = {
    family: 'ending', label: 'Wax stamp', tags: { energy: 'calm' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const s = 420 * U;
      const seal = el('div', `position:absolute;left:50%;top:40%;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;border-radius:50%;background:radial-gradient(circle at 35% 30%, ${mix(look.A, '#FFFFFF', 0.2)}, ${look.A} 60%, ${mix(look.A, '#000000', 0.3)} 100%);display:grid;place-items:center;text-align:center;box-shadow:0 ${40 * U}px ${90 * U}px ${-20 * U}px rgba(0,0,0,.6);`, L);
      el('div', `color:${on(look.A)};font-family:${look.display};font-weight:${look.dw};font-size:${s * 0.2}px;line-height:1.05;padding:0 ${30 * U}px;`, seal, esc(d.mono || (d.name || '').slice(0, 2).toUpperCase()));
      const name = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(${s / 2 + 50 * U}px);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${86 * U}px;letter-spacing:-.02em;color:${ink};`, L, esc(d.name || ''));
      const line = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(${s / 2 + 50 * U + 90 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${36 * U}px;color:${rgba(ink, 0.75)};`, L, esc(d.cta || ''));
      ctx.tl.fromTo(seal, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.55, ease: 'power4.in' }, t0);
      ctx.tl.fromTo(name, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      ctx.tl.fromTo(line, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 0.85);
      ctx.sfx.push({ t: t0 + 0.55, k: 'pop', v: 0.8 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 52. Neon sign ending: the call-to-action glows like a neon shop sign -- a punchy, nightlife-leaning sign-off.
  P['end-sign'] = {
    family: 'ending', label: 'Neon sign', tags: { energy: 'high' }, dur: 4.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx;
      const glowColor = look.A2 && look.A2 !== '#FFFFFF' ? look.A2 : look.A;
      const txt = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:40%;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${110 * U}px;line-height:1.05;letter-spacing:-.02em;color:${glowColor};text-shadow:0 0 ${10 * U}px ${glowColor}, 0 0 ${30 * U}px ${glowColor}, 0 0 ${70 * U}px ${rgba(glowColor, 0.8)};`, L, esc(d.cta || ''));
      const sub = el('div', `position:absolute;left:0;right:0;top:40%;transform:translateY(${70 * U}px);text-align:center;font-family:${look.ui};font-weight:600;font-size:${36 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba('#FFFFFF', 0.75)};`, L, esc(d.phone || d.name || ''));
      ctx.tl.fromTo(txt, { opacity: 0 }, { opacity: 1, duration: 0.15 }, t0 + 0.1).to(txt, { opacity: 0.3, duration: 0.07 }, t0 + 0.3).to(txt, { opacity: 1, duration: 0.07 }, t0 + 0.4).to(txt, { opacity: 0.4, duration: 0.05 }, t0 + 0.55).to(txt, { opacity: 1, duration: 0.3 }, t0 + 0.65);
      ctx.tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 1.0);
      ctx.sfx.push({ t: t0 + 0.1, k: 'chime', v: 0.5 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 53. Receipt footer ending: the itemised-paper look continues to the end, closing on a thank-you line
  // and the way to reach the business.
  P['end-receipt'] = {
    family: 'ending', label: 'Receipt footer', tags: { energy: 'calm' }, dur: 4.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx;
      const paper = el('div', `position:absolute;left:${W * 0.5 - 280 * U}px;top:${H * 0.22}px;width:${560 * U}px;padding:${50 * U}px ${44 * U}px;background:#FDFBF4;color:#1A1A1A;font-family:'Courier New', monospace;text-align:center;box-shadow:0 ${50 * U}px ${110 * U}px ${-30 * U}px rgba(0,0,0,.6);`, L);
      el('div', `font-weight:700;font-size:${44 * U}px;letter-spacing:.06em;text-transform:uppercase;`, paper, esc(d.name || ''));
      el('div', `font-size:${28 * U}px;opacity:.6;margin-top:${8 * U}px;`, paper, esc(d.where || ''));
      el('div', `margin-top:${30 * U}px;padding-top:${26 * U}px;border-top:${2 * U}px dashed rgba(0,0,0,.25);font-weight:800;font-size:${36 * U}px;`, paper, esc(d.cta || 'Thank you for your order'));
      if (d.phone) el('div', `margin-top:${16 * U}px;font-size:${30 * U}px;font-weight:700;`, paper, esc(d.phone));
      ctx.tl.fromTo(paper, { y: H, rotation: 3 }, { y: 0, rotation: 0, duration: 0.8, ease: 'power3.out' }, t0);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.4 });
      void W;
      return t0 + this.dur;
    },
  };

  // 54. Confetti burst ending: a celebratory close with paper confetti around the name and the way to order.
  P['end-confetti'] = {
    family: 'ending', label: 'Confetti burst', tags: { energy: 'high' }, dur: 4.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const cols = [look.A, look.A2, ink];
      const r = ctx.rand;
      for (let i = 0; i < 34; i++) {
        const c = el('div', `position:absolute;left:${50 + (r() - 0.5) * 90}%;top:${H * 0.42}px;width:${(10 + r() * 16) * U}px;height:${(6 + r() * 12) * U}px;background:${cols[i % cols.length]};border-radius:${2 * U}px;`, L);
        ctx.tl.fromTo(c, { y: 0, opacity: 0, rotation: 0 }, { y: (-280 - r() * 300) * U, opacity: 1, rotation: (r() - 0.5) * 600, duration: 0.5 + r() * 0.3, ease: 'power2.out' }, t0 + 0.1);
        ctx.tl.to(c, { y: (340 + r() * 240) * U, opacity: 0, duration: 0.8 + r() * 0.3, ease: 'power1.in' }, `>-0.1`);
      }
      const name = el('div', `position:absolute;left:0;right:0;top:${H * 0.42}px;transform:translateY(-50%);text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${130 * U}px;line-height:1;letter-spacing:-.03em;color:${ink};`, L, esc(d.name || ''));
      const cta = el('div', `position:absolute;left:0;right:0;top:${H * 0.42 + 100 * U}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${38 * U}px;letter-spacing:.14em;text-transform:uppercase;color:${L.dataset.kind === 'brand' ? ink : look.A};`, L, esc(d.cta || ''));
      ctx.tl.fromTo(name, { scale: 0, rotation: -6 }, { scale: 1, rotation: 0, duration: 0.55, ease: 'back.out(2.4)' }, t0 + 0.2);
      ctx.tl.fromTo(cta, { opacity: 0, y: 20 * U }, { opacity: 1, y: 0, duration: 0.5 }, t0 + 0.75);
      ctx.sfx.push({ t: t0 + 0.2, k: 'pop', v: 0.75 });
      void W;
      return t0 + this.dur;
    },
  };
  void sv;
})();
