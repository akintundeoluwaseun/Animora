(function () {
  'use strict';
  const P = window.PIECES, X = window.PIECE_UTILS;
  const { el, esc, rgba, on, inkOn } = X;
  const cardBg = (ctx, L, ink) => L.dataset.kind === 'brand' ? (ink === '#111114' ? 'rgba(255,255,255,.94)' : 'rgba(0,0,0,.4)') : (L.dataset.kind === 'light' ? '#FFFFFF' : rgba('#FFFFFF', 0.08));
  const fillColor = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? ink : look.A;
  const onFill = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? (ink === '#111114' ? '#F6F5F8' : '#111114') : on(look.A);

  // A second way to show "find us" that isn't a street-map pin: a plain radar drop, no roads -- quicker,
  // punchier, better for a business that only gave an area name, not a real parseable address.
  P['info-pin'] = {
    family: 'info', label: 'Pin drop', tags: { energy: 'medium' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const px = W * 0.5, py = H * 0.4;
      const ring = (dUp, delay) => {
        const r = el('div', `position:absolute;left:${px}px;top:${py}px;width:${dUp * U}px;height:${dUp * U}px;margin:${-dUp * U / 2}px 0 0 ${-dUp * U / 2}px;border-radius:50%;border:${4 * U}px solid ${look.A};`, L);
        // bounded, not infinite: an unbounded repeat on the shared master timeline makes GSAP report
        // an astronomically large (or infinite) total duration, which `renderVideo()` then uses
        // directly as the clip length -- so the cap also has to stay close to this piece's own
        // `dur` (3.6s), not just "finite". 2 repeats (3 pulses, ~5.4s) covers the pin-drop beat
        // without dragging the whole video out.
        ctx.tl.fromTo(r, { scale: 0.3, opacity: 0.9 }, { scale: 1, opacity: 0, duration: 1.3, ease: 'power2.out', repeat: 2, repeatDelay: 0.5 }, t0 + delay);
        return r;
      };
      ring(260, 0.3); ring(260, 0.9);
      const pin = el('div', `position:absolute;left:${px}px;top:${py}px;width:${140 * U}px;height:${186 * U}px;margin:${-186 * U}px 0 0 ${-70 * U}px;transform-origin:50% 100%;filter:drop-shadow(0 ${16 * U}px ${18 * U}px rgba(0,0,0,.45));`, L,
        `<svg viewBox="0 0 24 32" width="100%" height="100%"><path d="M12 31s10-11 10-19A10 10 0 0 0 2 12c0 8 10 19 10 19z" fill="${look.A}"/><circle cx="12" cy="12" r="4.4" fill="${on(look.A)}"/></svg>`);
      ctx.tl.fromTo(pin, { y: -H * 0.4, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.6)' }, t0 + 0.1);
      const card = el('div', `position:absolute;left:${90 * U}px;right:${90 * U}px;bottom:${H * 0.14}px;padding:${40 * U}px ${48 * U}px;border-radius:${36 * U}px;background:${cardBg(ctx, L, ink)};font-family:${look.ui};text-align:center;`, L);
      if (d.category) el('div', `font-weight:800;font-size:${26 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${L.dataset.kind === 'brand' ? onFill(ctx, L, ink, look) : look.A};opacity:.9;`, card, esc(d.category));
      el('div', `margin-top:${10 * U}px;font-family:${look.display};font-weight:${look.dw};font-size:${56 * U}px;line-height:1.1;color:${L.dataset.kind === 'brand' ? onFill(ctx, L, ink, look) : ink};`, card, esc(d.place || d.kicker || 'Find us'));
      ctx.tl.fromTo(card, { y: 200 * U, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }, t0 + 0.9);
      ctx.sfx.push({ t: t0 + 0.6, k: 'pop', v: 0.6 }, { t: t0 + 0.9, k: 'whoosh', v: 0.35 });
      return t0 + this.dur;
    },
  };

  // A third way, no pin or map at all: a plain "we serve this area" statement, for the business that just
  // wants its neighbourhood on screen rather than anything resembling directions.
  P['info-area'] = {
    family: 'info', label: 'Service area', tags: { energy: 'calm' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      for (let i = 0; i < 3; i++) {
        const sz = (560 + i * 260) * U;
        const ringEl = el('div', `position:absolute;left:50%;top:${H * 0.42}px;width:${sz}px;height:${sz}px;margin:${-sz / 2}px 0 0 ${-sz / 2}px;border-radius:50%;border:${2 * U}px solid ${rgba(ink, 0.12)};opacity:0;`, L);
        ctx.tl.fromTo(ringEl, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'power2.out' }, t0 + i * 0.12);
      }
      // kicker sits directly on the bare host background (no card under it), so it must use ink -- not look.A,
      // which on kind:'brand' IS the host background color and would be invisible against itself.
      el('div', `position:absolute;left:0;right:0;top:${H * 0.28}px;text-align:center;font-family:${look.ui};font-weight:800;font-size:${30 * U}px;letter-spacing:.24em;text-transform:uppercase;color:${rgba(ink, 0.55)};`, L, 'NOW SERVING');
      const name = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.37}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${72 * U}px;line-height:1.08;color:${ink};`, L, esc(d.place || ''));
      ctx.tl.fromTo(name, { opacity: 0, y: 24 * U }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, t0 + 0.3);
      if (d.category) {
        const tag = el('div', `position:absolute;left:50%;top:${H * 0.56}px;transform:translateX(-50%);padding:${16 * U}px ${34 * U}px;border-radius:999px;background:${fillColor(ctx, L, ink, look)};color:${onFill(ctx, L, ink, look)};font-family:${look.ui};font-weight:700;font-size:${28 * U}px;white-space:nowrap;`, L, esc(d.category));
        ctx.tl.fromTo(tag, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2.2)' }, t0 + 0.9);
      }
      ctx.sfx.push({ t: t0 + 0.3, k: 'whoosh', v: 0.4 });
      void W;
      return t0 + this.dur;
    },
  };

  // A second "how do I ask" style, quicker than the full DM thread: one question, one answer, flash-card style.
  P['info-faq'] = {
    family: 'info', label: 'Quick FAQ', tags: { energy: 'calm' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const card = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.3}px;padding:${50 * U}px ${56 * U}px;border-radius:${44 * U}px;background:${cardBg(ctx, L, ink)};font-family:${look.ui};`, L);
      const qc = L.dataset.kind === 'brand' ? onFill(ctx, L, ink, look) : ink;
      el('div', `width:${64 * U}px;height:${64 * U}px;border-radius:50%;background:${fillColor(ctx, L, ink, look)};color:${onFill(ctx, L, ink, look)};display:grid;place-items:center;font-weight:800;font-size:${36 * U}px;font-family:${look.display};`, card, '?');
      const q = el('div', `margin-top:${26 * U}px;font-weight:700;font-size:${38 * U}px;line-height:1.3;color:${qc};opacity:0;`, card, esc(d.q || 'Do you deliver?'));
      const divider = el('div', `margin:${30 * U}px 0;height:${2 * U}px;background:${rgba(qc, 0.14)};`, card);
      const a = el('div', `font-weight:600;font-size:${36 * U}px;line-height:1.3;color:${L.dataset.kind === 'brand' ? onFill(ctx, L, ink, look) : look.A};opacity:0;`, card, esc(d.a || 'Yes, every day.'));
      ctx.tl.fromTo(card, { y: 120 * U, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }, t0);
      ctx.tl.fromTo(q, { opacity: 0, y: 14 * U }, { opacity: 1, y: 0, duration: 0.45 }, t0 + 0.55);
      ctx.tl.fromTo(a, { opacity: 0, y: 14 * U }, { opacity: 1, y: 0, duration: 0.45 }, t0 + 1.6);
      ctx.sfx.push({ t: t0 + 0.55, k: 'pop', v: 0.4 }, { t: t0 + 1.6, k: 'chime', v: 0.55 });
      void divider; void W; void H;
      return t0 + this.dur;
    },
  };

  // A second "reach us" style for a phone number: a message bubble, not a dial pad -- for a business whose
  // customers message first and only call once the order's confirmed.
  P['info-whatsapp'] = {
    family: 'info', label: 'Message us', tags: { energy: 'medium' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const bubble = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${H * 0.36}px;padding:${46 * U}px ${52 * U}px;border-radius:${46 * U}px ${46 * U}px ${46 * U}px ${12 * U}px;background:${cardBg(ctx, L, ink)};font-family:${look.ui};display:flex;align-items:center;gap:${28 * U}px;`, L);
      const badgeInk = L.dataset.kind === 'brand' ? onFill(ctx, L, ink, look) : ink;
      el('div', `width:${100 * U}px;height:${100 * U}px;border-radius:50%;background:#25D366;display:grid;place-items:center;flex:none;`, bubble,
        `<svg width="${50 * U}" height="${50 * U}" viewBox="0 0 24 24" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8 1-.1.1-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.4-1.8-.1-.2 0-.4.1-.5l.4-.4c.1-.2.2-.3.2-.5.1-.2 0-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.2.3-1 .9-1 2.3s1 2.7 1.1 2.9c.1.2 2 3 4.8 4.3.7.3 1.2.4 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z"/></svg>`);
      const txt = el('div', '', bubble);
      el('div', `font-weight:800;font-size:${44 * U}px;color:${badgeInk};letter-spacing:-.01em;`, txt, esc(d.phone || ''));
      el('div', `margin-top:${4 * U}px;font-weight:600;font-size:${28 * U}px;color:${badgeInk};opacity:.8;`, txt, esc(d.cta || 'Message us to order'));
      ctx.tl.fromTo(bubble, { scale: 0.85, opacity: 0, y: 30 * U }, { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: 'back.out(1.8)' }, t0 + 0.2);
      ctx.tl.to(bubble, { y: -10 * U, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 3 }, t0 + 1.0);
      ctx.sfx.push({ t: t0 + 0.2, k: 'pop', v: 0.55 }, { t: t0 + 1.0, k: 'tick', v: 0.3 });
      void W;
      return t0 + this.dur;
    },
  };
})();
